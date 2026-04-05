import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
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
        const sessionData = JSON.stringify({
          email: input.email,
          id: Math.random().toString(36).substr(2, 9),
          name: input.email.split("@")[0],
          createdAt: new Date().toISOString(),
        });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.setHeader("Set-Cookie", `${COOKIE_NAME}=${encodeURIComponent(sessionData)}; Path=/; HttpOnly; Secure; SameSite=None; Max-Age=2592000`);
        return { success: true };
      }),
    
    emailLogin: publicProcedure
      .input(z.object({ email: z.string().email(), password: z.string().min(6) }))
      .mutation(async ({ ctx, input }) => {
        const sessionData = JSON.stringify({
          email: input.email,
          id: Math.random().toString(36).substr(2, 9),
          name: input.email.split("@")[0],
          createdAt: new Date().toISOString(),
        });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.setHeader("Set-Cookie", `${COOKIE_NAME}=${encodeURIComponent(sessionData)}; Path=/; HttpOnly; Secure; SameSite=None; Max-Age=2592000`);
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
          orderCount: revenue.orderCount,
          revenuePct: pct(revenue.totalRevenue, prevRevenue.totalRevenue),
          shippingPct: pct(revenue.totalShipping, prevRevenue.totalShipping),
          expensesPct: pct(expenseStats.totalExpenses, prevExpenses.totalExpenses),
          netProfitPct: pct(netProfit, prevRevenue.totalRevenue - prevExpenses.totalExpenses),
        };
      }),

    revenueChart: protectedProcedure
      .input(z.object({
        filter: z.enum(["7d", "30d", "90d", "1yr", "custom"]).default("30d"),
        groupBy: z.enum(["daily", "weekly", "monthly"]).default("daily"),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }))
      .query(async ({ ctx, input }) => {
        const { start, end } = dateRangeFromFilter(input.filter, input.startDate, input.endDate);
        const allOrders = await getOrders(ctx.user.id, start, end, 5000, 0);
        const allExpenses = await getExpenses(ctx.user.id, start, end, 5000, 0);

        // Group by date
        const buckets: Record<string, { date: string; revenue: number; shipping: number; expenses: number }> = {};

        const getKey = (date: Date) => {
          if (input.groupBy === "monthly") {
            return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
          }
          if (input.groupBy === "weekly") {
            const d = new Date(date);
            d.setDate(d.getDate() - d.getDay());
            return d.toISOString().slice(0, 10);
          }
          return date.toISOString().slice(0, 10);
        };

        for (const o of allOrders) {
          const key = getKey(o.orderDate);
          if (!buckets[key]) buckets[key] = { date: key, revenue: 0, shipping: 0, expenses: 0 };
          buckets[key].revenue += parseFloat(String(o.orderTotal));
          buckets[key].shipping += parseFloat(String(o.customerPaidShipping));
        }

        for (const e of allExpenses) {
          const key = getKey(e.date);
          if (!buckets[key]) buckets[key] = { date: key, revenue: 0, shipping: 0, expenses: 0 };
          buckets[key].expenses += parseFloat(String(e.amount));
        }

        return Object.values(buckets)
          .sort((a, b) => a.date.localeCompare(b.date))
          .map((b) => ({
            ...b,
            revenue: parseFloat(b.revenue.toFixed(2)),
            shipping: parseFloat(b.shipping.toFixed(2)),
            expenses: parseFloat(b.expenses.toFixed(2)),
            net: parseFloat((b.revenue - b.expenses).toFixed(2)),
          }));
      }),

    expenseBreakdown: protectedProcedure
      .input(z.object({
        filter: z.enum(["7d", "30d", "90d", "1yr", "custom"]).default("30d"),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }))
      .query(async ({ ctx, input }) => {
        const { start, end } = dateRangeFromFilter(input.filter, input.startDate, input.endDate);
        const [cats, allExpenses] = await Promise.all([
          getExpenseCategories(ctx.user.id),
          getExpenses(ctx.user.id, start, end, 5000, 0),
        ]);

        const catMap = Object.fromEntries(cats.map((c) => [c.id, c]));
        const breakdown: Record<string, { name: string; value: number; color: string }> = {};

        for (const e of allExpenses) {
          const cat = e.categoryId ? catMap[e.categoryId] : null;
          const key = cat?.name ?? "Other";
          const color = cat?.color ?? "#6b7280";
          if (!breakdown[key]) breakdown[key] = { name: key, value: 0, color };
          breakdown[key].value += parseFloat(String(e.amount));
        }

        return Object.values(breakdown)
          .map((b) => ({ ...b, value: parseFloat(b.value.toFixed(2)) }))
          .sort((a, b) => b.value - a.value);
      }),
  }),

  // ─── Orders ─────────────────────────────────────────────────────────────────
  orders: router({
    list: protectedProcedure
      .input(z.object({
        limit: z.number().min(1).max(500).default(50),
        offset: z.number().min(0).default(0),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }))
      .query(async ({ ctx, input }) => {
        const start = input.startDate ? new Date(input.startDate) : undefined;
        const end = input.endDate ? new Date(input.endDate) : undefined;
        const [list, total] = await Promise.all([
          getOrders(ctx.user.id, start, end, input.limit, input.offset),
          getOrderCount(ctx.user.id),
        ]);
        return { list, total };
      }),
  }),

  // ─── Expenses ───────────────────────────────────────────────────────────────
  expenses: router({
    list: protectedProcedure
      .input(z.object({
        limit: z.number().min(1).max(500).default(50),
        offset: z.number().min(0).default(0),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }))
      .query(async ({ ctx, input }) => {
        const start = input.startDate ? new Date(input.startDate) : undefined;
        const end = input.endDate ? new Date(input.endDate) : undefined;
        return getExpenses(ctx.user.id, start, end, input.limit, input.offset);
      }),

    categories: protectedProcedure.query(async ({ ctx }) => {
      return getExpenseCategories(ctx.user.id);
    }),

    create: protectedProcedure
      .input(z.object({
        description: z.string().min(1),
        amount: z.number().positive(),
        date: z.string(),
        categoryId: z.number().optional(),
        vendor: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await insertExpense({
          userId: ctx.user.id,
          description: input.description,
          amount: input.amount.toFixed(2),
          date: new Date(input.date),
          categoryId: input.categoryId ?? null,
          vendor: input.vendor ?? null,
          notes: input.notes ?? null,
        });
        return { success: true };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        description: z.string().optional(),
        amount: z.number().positive().optional(),
        date: z.string().optional(),
        categoryId: z.number().nullable().optional(),
        vendor: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await updateExpense(id, ctx.user.id, {
          ...data,
          amount: data.amount?.toFixed(2),
          date: data.date ? new Date(data.date) : undefined,
        });
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deleteExpense(input.id, ctx.user.id);
        return { success: true };
      }),

    importCsv: protectedProcedure
      .input(z.object({
        rows: z.array(z.object({
          description: z.string(),
          amount: z.number(),
          date: z.string(),
          category: z.string().optional(),
          vendor: z.string().optional(),
        })),
        fileName: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const cats = await getExpenseCategories(ctx.user.id);
        const catMap = Object.fromEntries(cats.map((c) => [c.name.toLowerCase(), c.id]));

        const job = await createImportJob(ctx.user.id, "expenses_csv", input.fileName);
        let processed = 0;

        for (const row of input.rows) {
          const catId = row.category ? catMap[row.category.toLowerCase()] ?? null : null;
          await insertExpense({
            userId: ctx.user.id,
            description: row.description,
            amount: row.amount.toFixed(2),
            date: new Date(row.date),
            categoryId: catId,
            vendor: row.vendor ?? null,
          });
          processed++;
        }

        if (job) {
          await updateImportJob((job as { insertId?: number }).insertId ?? 0, {
            status: "completed",
            totalRows: input.rows.length,
            processedRows: processed,
          });
        }

        return { success: true, processed };
      }),
  }),

  // ─── Walmart ─────────────────────────────────────────────────────────────────
  walmart: router({
    getConnection: protectedProcedure.query(async ({ ctx }) => {
      const conn = await getWalmartConnection(ctx.user.id);
      if (!conn) return null;
      return {
        id: conn.id,
        clientId: conn.clientId,
        isActive: conn.isActive,
        lastSyncAt: conn.lastSyncAt,
        createdAt: conn.createdAt,
      };
    }),

    connect: protectedProcedure
      .input(z.object({
        clientId: z.string().min(1),
        clientSecret: z.string().min(1),
      }))
      .mutation(async ({ ctx, input }) => {
        const encrypted = encryptSecret(input.clientSecret);
        await upsertWalmartConnection(ctx.user.id, input.clientId, encrypted);
        await upsertUserSettings(ctx.user.id, { walmartConnected: true });
        return { success: true };
      }),

    testConnection: protectedProcedure.mutation(async ({ ctx }) => {
      const conn = await getWalmartConnection(ctx.user.id);
      if (!conn) throw new TRPCError({ code: "NOT_FOUND", message: "No Walmart connection found" });
      const clientSecret = decryptSecret(conn.clientSecretEncrypted);
      try {
        await getWalmartAccessToken(conn.id, conn.clientId, clientSecret);
        return { success: true, message: "Connection verified successfully" };
      } catch (err) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: `Connection test failed: ${(err as Error).message}`,
        });
      }
    }),

    syncOrders: protectedProcedure
      .input(z.object({ daysBack: z.number().min(1).max(365).default(30) }))
      .mutation(async ({ ctx, input }) => {
        const conn = await getWalmartConnection(ctx.user.id);
        if (!conn) throw new TRPCError({ code: "NOT_FOUND", message: "No Walmart connection found" });

        const clientSecret = decryptSecret(conn.clientSecretEncrypted);
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - input.daysBack);

        const rawOrders = await fetchWalmartOrders(
          conn.id,
          conn.clientId,
          clientSecret,
          startDate.toISOString().slice(0, 10)
        );

        const ordersToInsert = rawOrders.map((o) => ({
          ...o,
          userId: ctx.user.id,
        }));

        await insertOrders(ordersToInsert);
        await updateWalmartSyncTime(conn.id);

        return { success: true, imported: rawOrders.length };
      }),
  }),

  // ─── Reports ─────────────────────────────────────────────────────────────────
  reports: router({
    summary: protectedProcedure
      .input(z.object({
        filter: z.enum(["7d", "30d", "90d", "1yr", "custom"]).default("30d"),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }))
      .query(async ({ ctx, input }) => {
        const { start, end } = dateRangeFromFilter(input.filter, input.startDate, input.endDate);
        const [revenue, expenseStats, allOrders, allExpenses] = await Promise.all([
          getRevenueStats(ctx.user.id, start, end),
          getExpenseStats(ctx.user.id, start, end),
          getOrders(ctx.user.id, start, end, 5000, 0),
          getExpenses(ctx.user.id, start, end, 5000, 0),
        ]);

        return {
          period: { start, end, filter: input.filter },
          totalRevenue: revenue.totalRevenue,
          totalShipping: revenue.totalShipping,
          totalExpenses: expenseStats.totalExpenses,
          netProfit: revenue.totalRevenue - expenseStats.totalExpenses,
          orderCount: revenue.orderCount,
          orders: allOrders,
          expenses: allExpenses,
        };
      }),

    exportCsv: protectedProcedure
      .input(z.object({
        filter: z.enum(["7d", "30d", "90d", "1yr", "custom"]).default("30d"),
        type: z.enum(["orders", "expenses", "summary"]).default("summary"),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }))
      .query(async ({ ctx, input }) => {
        const { start, end } = dateRangeFromFilter(input.filter, input.startDate, input.endDate);

        if (input.type === "orders") {
          const list = await getOrders(ctx.user.id, start, end, 5000, 0);
          const rows = list.map((o) => ({
            orderId: o.externalOrderId,
            date: o.orderDate.toISOString().slice(0, 10),
            total: o.orderTotal,
            shipping: o.customerPaidShipping,
            status: o.status,
            channel: o.channel,
          }));
          return { type: "orders", rows };
        }

        if (input.type === "expenses") {
          const list = await getExpenses(ctx.user.id, start, end, 5000, 0);
          const rows = list.map((e) => ({
            date: e.date.toISOString().slice(0, 10),
            description: e.description,
            amount: e.amount,
            vendor: e.vendor ?? "",
          }));
          return { type: "expenses", rows };
        }

        // Summary
        const [revenue, expenseStats] = await Promise.all([
          getRevenueStats(ctx.user.id, start, end),
          getExpenseStats(ctx.user.id, start, end),
        ]);
        return {
          type: "summary",
          rows: [{
            period: `${start.toISOString().slice(0, 10)} to ${end.toISOString().slice(0, 10)}`,
            totalRevenue: revenue.totalRevenue,
            totalShipping: revenue.totalShipping,
            totalExpenses: expenseStats.totalExpenses,
            netProfit: revenue.totalRevenue - expenseStats.totalExpenses,
            orderCount: revenue.orderCount,
          }],
        };
      }),
  }),

  // ─── Settings ────────────────────────────────────────────────────────────────
  settings: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return getUserSettings(ctx.user.id);
    }),

    seedDemo: protectedProcedure.mutation(async ({ ctx }) => {
      await seedDemoData(ctx.user.id);
      return { success: true };
    }),

    importJobs: protectedProcedure.query(async ({ ctx }) => {
      return getImportJobs(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
