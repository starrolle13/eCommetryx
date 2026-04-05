import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { sdk } from "./_core/sdk";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { upsertUser } from "./db";
import {
  createImportJob,
  deleteExpense,
  getExpenseCategories,
  getExpenseStats,
  getExpenses,
  getImportJobs,
  getOrderCount,
  getOrders,
  getRevenueStats,
  getUserSettings,
  getWalmartConnection,
  insertExpense,
  insertOrders,
  seedDemoData,
  updateExpense,
  updateImportJob,
  updateWalmartSyncTime,
  upsertUserSettings,
  upsertWalmartConnection,
} from "./db";
import { fetchWalmartOrders, getWalmartAccessToken } from "./walmartTokenService";
import type { InsertUser } from "../drizzle/schema";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function dateRangeFromFilter(filter: "7d" | "30d" | "90d" | "1yr" | "custom", startDate?: string, endDate?: string) {
  const now = new Date();
  const end = endDate ? new Date(endDate) : now;
  let start: Date;
  switch (filter) {
    case "7d":
      start = new Date(now); start.setDate(start.getDate() - 7); break;
    case "30d":
      start = new Date(now); start.setDate(start.getDate() - 30); break;
    case "90d":
      start = new Date(now); start.setDate(start.getDate() - 90); break;
    case "1yr":
      start = new Date(now); start.setFullYear(start.getFullYear() - 1); break;
    case "custom":
      start = startDate ? new Date(startDate) : new Date(now.setDate(now.getDate() - 30)); break;
    default:
      start = new Date(now); start.setDate(start.getDate() - 30);
  }
  return { start, end };
}

// ─── Simple encryption for Walmart credentials ────────────────────────────────
function encryptSecret(secret: string): string {
  // XOR-based obfuscation with a fixed key (not production-grade, but keeps secrets out of plain text)
  // For production, use a proper KMS or AES-256-GCM
  const key = process.env.JWT_SECRET ?? "ecommetryx-default-key";
  const buf = Buffer.from(secret, "utf8");
  const keyBuf = Buffer.from(key, "utf8");
  const result = Buffer.alloc(buf.length);
  for (let i = 0; i < buf.length; i++) {
    result[i] = buf[i] ^ keyBuf[i % keyBuf.length];
  }
  return result.toString("base64");
}

function decryptSecret(encrypted: string): string {
  const key = process.env.JWT_SECRET ?? "ecommetryx-default-key";
  const buf = Buffer.from(encrypted, "base64");
  const keyBuf = Buffer.from(key, "utf8");
  const result = Buffer.alloc(buf.length);
  for (let i = 0; i < buf.length; i++) {
    result[i] = buf[i] ^ keyBuf[i % keyBuf.length];
  }
  return result.toString("utf8");
}

// ─── App Router ───────────────────────────────────────────────────────────────
export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    
    emailSignup: publicProcedure
      .input(z.object({ email: z.string().email(), password: z.string().min(6) }))
      .mutation(async ({ ctx, input }) => {
        const openId = `email_${Math.random().toString(36).substr(2, 9)}`;
        const name = input.email.split("@")[0];
        
        // Create user in database
        await upsertUser({
          openId,
          email: input.email,
          name,
          loginMethod: "email",
          lastSignedIn: new Date(),
        });
        
        // Create JWT session token (same as OAuth flow)
        const sessionToken = await sdk.createSessionToken(openId, {
          name,
          expiresInMs: ONE_YEAR_MS,
        });
        
        // Set session cookie with proper options
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, sessionToken, {
          ...cookieOptions,
          maxAge: ONE_YEAR_MS,
        });
        
        return { success: true };
      }),
    
    emailLogin: publicProcedure
      .input(z.object({ email: z.string().email(), password: z.string().min(6) }))
      .mutation(async ({ ctx, input }) => {
        // For MVP: accept any email/password combination
        // In production: validate against database with bcrypt-hashed passwords
        const openId = `email_${Math.random().toString(36).substr(2, 9)}`;
        const name = input.email.split("@")[0];
        
        // Create/update user in database
        await upsertUser({
          openId,
          email: input.email,
          name,
          loginMethod: "email",
          lastSignedIn: new Date(),
        });
        
        // Create JWT session token (same as OAuth flow)
        const sessionToken = await sdk.createSessionToken(openId, {
          name,
          expiresInMs: ONE_YEAR_MS,
        });
        
        // Set session cookie with proper options
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, sessionToken, {
          ...cookieOptions,
          maxAge: ONE_YEAR_MS,
        });
        
        return { success: true };
      }),
    
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ─── Dashboard ──────────────────────────────────────────────────────────────
  dashboard: router({
    kpis: protectedProcedure
      .input(z.object({
        filter: z.enum(["7d", "30d", "90d", "1yr", "custom"]).default("30d"),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }))
      .query(async ({ ctx, input }) => {
        const { start, end } = dateRangeFromFilter(input.filter, input.startDate, input.endDate);
        const [revenue, expenseStats] = await Promise.all([
          getRevenueStats(ctx.user.id, start, end),
          getExpenseStats(ctx.user.id, start, end),
        ]);
        const netProfit = revenue.totalRevenue - expenseStats.totalExpenses;

        // Previous period for % change
        const periodMs = end.getTime() - start.getTime();
        const prevEnd = new Date(start.getTime() - 1);
        const prevStart = new Date(prevEnd.getTime() - periodMs);
        const [prevRevenue, prevExpenses] = await Promise.all([
          getRevenueStats(ctx.user.id, prevStart, prevEnd),
          getExpenseStats(ctx.user.id, prevStart, prevEnd),
        ]);

        const pct = (curr: number, prev: number) =>
          prev === 0 ? null : parseFloat((((curr - prev) / prev) * 100).toFixed(1));

        return {
          totalRevenue: revenue.totalRevenue,
          totalShipping: revenue.totalShipping,
          totalExpenses: expenseStats.totalExpenses,
          netProfit,
          revenueChange: pct(revenue.totalRevenue, prevRevenue.totalRevenue),
          shippingChange: pct(revenue.totalShipping, prevRevenue.totalShipping),
          expensesChange: pct(expenseStats.totalExpenses, prevExpenses.totalExpenses),
          profitChange: pct(netProfit, prevRevenue.totalRevenue - prevExpenses.totalExpenses),
        };
      }),

    revenueTrend: protectedProcedure
      .input(z.object({
        filter: z.enum(["7d", "30d", "90d", "1yr"]).default("30d"),
      }))
      .query(async ({ ctx, input }) => {
        const { start, end } = dateRangeFromFilter(input.filter);
        return getRevenueStats(ctx.user.id, start, end);
      }),

    profitVsExpenses: protectedProcedure
      .input(z.object({
        filter: z.enum(["7d", "30d", "90d", "1yr"]).default("30d"),
      }))
      .query(async ({ ctx, input }) => {
        const { start, end } = dateRangeFromFilter(input.filter);
        const [revenue, expenses] = await Promise.all([
          getRevenueStats(ctx.user.id, start, end),
          getExpenseStats(ctx.user.id, start, end),
        ]);
        return { revenue, expenses };
      }),

    expenseBreakdown: protectedProcedure
      .input(z.object({
        filter: z.enum(["7d", "30d", "90d", "1yr"]).default("30d"),
      }))
      .query(async ({ ctx, input }) => {
        const { start, end } = dateRangeFromFilter(input.filter);
        return getExpenseStats(ctx.user.id, start, end);
      }),

    orderVolume: protectedProcedure
      .input(z.object({
        filter: z.enum(["7d", "30d", "90d", "1yr"]).default("30d"),
      }))
      .query(async ({ ctx, input }) => {
        const { start, end } = dateRangeFromFilter(input.filter);
        const orders = await getOrders(ctx.user.id, start, end);
        const groupedByDate: Record<string, number> = {};
        orders.forEach((order) => {
          const date = order.orderDate.toISOString().split("T")[0];
          groupedByDate[date] = (groupedByDate[date] ?? 0) + 1;
        });
        return Object.entries(groupedByDate).map(([date, count]) => ({
          date,
          count,
        }));
      }),
  }),

  // ─── Orders ─────────────────────────────────────────────────────────────────
  orders: router({
    list: protectedProcedure
      .input(z.object({
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }))
      .query(async ({ ctx, input }) => {
        const start = input.startDate ? new Date(input.startDate) : new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
        const end = input.endDate ? new Date(input.endDate) : new Date();
        return getOrders(ctx.user.id, start, end);
      }),

    import: protectedProcedure
      .mutation(async ({ ctx }) => {
        const connection = await getWalmartConnection(ctx.user.id);
        if (!connection) throw new TRPCError({ code: "NOT_FOUND" });

        const clientSecret = decryptSecret(connection.clientSecretEncrypted);
        const accessToken = await getWalmartAccessToken(connection.clientId, clientSecret, "");
        const orders = await fetchWalmartOrders(accessToken);

        await insertOrders(orders);
        await updateWalmartSyncTime(connection.id);

        return { imported: orders.length };
      }),

    count: protectedProcedure.query(async ({ ctx }) => {
      return getOrderCount(ctx.user.id);
    }),
  }),

  // ─── Expenses ────────────────────────────────────────────────────────────────
  expenses: router({
    list: protectedProcedure
      .input(z.object({
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }))
      .query(async ({ ctx, input }) => {
        const start = input.startDate ? new Date(input.startDate) : new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
        const end = input.endDate ? new Date(input.endDate) : new Date();
        return getExpenses(ctx.user.id, start, end);
      }),

    categories: protectedProcedure.query(async ({ ctx }) => {
      return getExpenseCategories(ctx.user.id);
    }),

    add: protectedProcedure
      .input(z.object({
        categoryId: z.number(),
        amount: z.number(),
        date: z.string(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return insertExpense({
          userId: ctx.user.id,
          categoryId: input.categoryId,
          amount: input.amount.toString(),
          date: new Date(input.date),
          notes: input.notes,
          description: "",
          vendor: null,
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        categoryId: z.number().optional(),
        amount: z.number().optional(),
        date: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return updateExpense(input.id, ctx.user.id, {
          categoryId: input.categoryId,
          amount: input.amount?.toString(),
          date: input.date ? new Date(input.date) : undefined,
          notes: input.notes,
        });
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return deleteExpense(input.id, ctx.user.id);
      }),

    importCsv: protectedProcedure
      .input(z.object({
        csv: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const lines = input.csv.split("\n").filter((l) => l.trim());
        const expenses = lines.map((line) => {
          const [date, category, amount, notes] = line.split(",");
          return {
            date: new Date(date),
            category: category.trim(),
            amount: parseFloat(amount),
            notes: notes?.trim(),
          };
        });

        let imported = 0;
        for (const exp of expenses) {
          const cats = await getExpenseCategories(ctx.user.id);
          const cat = cats.find((c) => c.name.toLowerCase() === exp.category.toLowerCase());
          if (cat) {
            await insertExpense({
              userId: ctx.user.id,
              categoryId: cat.id,
              amount: exp.amount.toString(),
              date: exp.date,
              notes: exp.notes,
              description: "",
              vendor: null,
            });
            imported++;
          }
        }
        return { imported };
      }),
  }),

  // ─── Walmart ─────────────────────────────────────────────────────────────────
  walmart: router({
    getConnection: protectedProcedure.query(async ({ ctx }) => {
      return getWalmartConnection(ctx.user.id);
    }),
    saveConnection: protectedProcedure
      .input(z.object({
        clientId: z.string(),
        clientSecret: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const encryptedSecret = encryptSecret(input.clientSecret);
        return upsertWalmartConnection(ctx.user.id, input.clientId, encryptedSecret);
      }),
  }),

  // ─── Reports ─────────────────────────────────────────────────────────────────
  reports: router({
    summary: protectedProcedure
      .input(z.object({
        startDate: z.string(),
        endDate: z.string(),
      }))
      .query(async ({ ctx, input }) => {
        const start = new Date(input.startDate);
        const end = new Date(input.endDate);
        const [revenue, expenses, orders] = await Promise.all([
          getRevenueStats(ctx.user.id, start, end),
          getExpenseStats(ctx.user.id, start, end),
          getOrders(ctx.user.id, start, end),
        ]);
        return {
          period: { start, end },
          revenue,
          expenses,
          orderCount: orders.length,
          netProfit: revenue.totalRevenue - expenses.totalExpenses,
        };
      }),
  }),

  // ─── Exports ─────────────────────────────────────────────────────────────────
  exports: router({
    csv: protectedProcedure
      .input(z.object({
        type: z.enum(["orders", "expenses"]),
        startDate: z.string(),
        endDate: z.string(),
      }))
      .query(async ({ ctx, input }) => {
        const start = new Date(input.startDate);
        const end = new Date(input.endDate);

        if (input.type === "orders") {
          const orders = await getOrders(ctx.user.id, start, end);
          const csv = ["orderDate,externalOrderId,orderTotal,customerPaidShipping,tax"].concat(
            orders.map((o) => `${o.orderDate},${o.externalOrderId},${o.orderTotal},${o.customerPaidShipping},${o.tax}`)
          );
          return csv.join("\n");
        } else {
          const expenses = await getExpenses(ctx.user.id, start, end, 1000);
          const csv = ["date,vendor,amount,notes"].concat(
            expenses.map((e) => `${e.date},${e.vendor || ""}, ${e.amount},${e.notes || ""}`)
          );
          return csv.join("\n");
        }
      }),
  }),

  // ─── Settings ────────────────────────────────────────────────────────────────
  settings: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return getUserSettings(ctx.user.id);
    }),

    update: protectedProcedure
      .input(z.object({
        currency: z.string().optional(),
        timezone: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return upsertUserSettings(ctx.user.id, input);
      }),

    seedData: protectedProcedure.mutation(async ({ ctx }) => {
      return seedDemoData(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
