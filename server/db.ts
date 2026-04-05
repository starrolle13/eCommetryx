import { and, desc, eq, gte, lte, sql, sum } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  ExpenseCategory,
  InsertUser,
  Order,
  expenseCategories,
  expenses,
  importJobs,
  orders,
  reportSnapshots,
  userSettings,
  users,
  walmartConnections,
  walmartTokenCache,
  workspaces,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ────────────────────────────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};

  const textFields = ["name", "email", "loginMethod"] as const;
  for (const field of textFields) {
    const value = user[field];
    if (value === undefined) continue;
    const normalized = value ?? null;
    values[field] = normalized;
    updateSet[field] = normalized;
  }

  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }

  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

// ─── User Settings ────────────────────────────────────────────────────────────
export async function getUserSettings(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(userSettings).where(eq(userSettings.userId, userId)).limit(1);
  return result[0] ?? null;
}

export async function upsertUserSettings(userId: number, data: Partial<typeof userSettings.$inferInsert>) {
  const db = await getDb();
  if (!db) return;
  await db
    .insert(userSettings)
    .values({ userId, ...data })
    .onDuplicateKeyUpdate({ set: data });
}

// ─── Walmart Connection ───────────────────────────────────────────────────────
export async function getWalmartConnection(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(walmartConnections)
    .where(and(eq(walmartConnections.userId, userId), eq(walmartConnections.isActive, true)))
    .limit(1);
  return result[0] ?? null;
}

export async function upsertWalmartConnection(userId: number, clientId: string, clientSecretEncrypted: string) {
  const db = await getDb();
  if (!db) return;
  // Deactivate existing
  await db
    .update(walmartConnections)
    .set({ isActive: false })
    .where(eq(walmartConnections.userId, userId));
  // Insert new
  await db.insert(walmartConnections).values({ userId, clientId, clientSecretEncrypted, isActive: true });
}

export async function updateWalmartSyncTime(connectionId: number) {
  const db = await getDb();
  if (!db) return;
  await db
    .update(walmartConnections)
    .set({ lastSyncAt: new Date() })
    .where(eq(walmartConnections.id, connectionId));
}

// ─── Token Cache ──────────────────────────────────────────────────────────────
export async function getValidToken(connectionId: number) {
  const db = await getDb();
  if (!db) return null;
  const now = new Date();
  const result = await db
    .select()
    .from(walmartTokenCache)
    .where(
      and(
        eq(walmartTokenCache.connectionId, connectionId),
        gte(walmartTokenCache.expiresAt, now)
      )
    )
    .orderBy(desc(walmartTokenCache.createdAt))
    .limit(1);
  return result[0] ?? null;
}

export async function saveToken(connectionId: number, accessToken: string, expiresInSeconds: number) {
  const db = await getDb();
  if (!db) return;
  const expiresAt = new Date(Date.now() + expiresInSeconds * 1000 - 60_000); // 1 min buffer
  await db.insert(walmartTokenCache).values({ connectionId, accessToken, expiresAt });
}

// ─── Orders ───────────────────────────────────────────────────────────────────
export async function getOrders(userId: number, startDate?: Date, endDate?: Date, limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [eq(orders.userId, userId)];
  if (startDate) conditions.push(gte(orders.orderDate, startDate));
  if (endDate) conditions.push(lte(orders.orderDate, endDate));
  return db
    .select()
    .from(orders)
    .where(and(...conditions))
    .orderBy(desc(orders.orderDate))
    .limit(limit)
    .offset(offset);
}

export async function getOrderCount(userId: number) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(orders)
    .where(eq(orders.userId, userId));
  return result[0]?.count ?? 0;
}

export async function insertOrders(orderList: (typeof orders.$inferInsert)[]) {
  const db = await getDb();
  if (!db || orderList.length === 0) return;
  await db.insert(orders).values(orderList).onDuplicateKeyUpdate({ set: { updatedAt: new Date() } });
}

// ─── Revenue Stats ────────────────────────────────────────────────────────────
export async function getRevenueStats(userId: number, startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) return { totalRevenue: 0, totalShipping: 0, orderCount: 0 };
  const result = await db
    .select({
      totalRevenue: sum(orders.orderTotal),
      totalShipping: sum(orders.customerPaidShipping),
      orderCount: sql<number>`count(*)`,
    })
    .from(orders)
    .where(
      and(
        eq(orders.userId, userId),
        gte(orders.orderDate, startDate),
        lte(orders.orderDate, endDate)
      )
    );
  return {
    totalRevenue: parseFloat(result[0]?.totalRevenue ?? "0"),
    totalShipping: parseFloat(result[0]?.totalShipping ?? "0"),
    orderCount: result[0]?.orderCount ?? 0,
  };
}

// ─── Expenses ─────────────────────────────────────────────────────────────────
export async function getExpenses(userId: number, startDate?: Date, endDate?: Date, limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [eq(expenses.userId, userId)];
  if (startDate) conditions.push(gte(expenses.date, startDate));
  if (endDate) conditions.push(lte(expenses.date, endDate));
  return db
    .select()
    .from(expenses)
    .where(and(...conditions))
    .orderBy(desc(expenses.date))
    .limit(limit)
    .offset(offset);
}

export async function getExpenseStats(userId: number, startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) return { totalExpenses: 0 };
  const result = await db
    .select({ totalExpenses: sum(expenses.amount) })
    .from(expenses)
    .where(
      and(
        eq(expenses.userId, userId),
        gte(expenses.date, startDate),
        lte(expenses.date, endDate)
      )
    );
  return { totalExpenses: parseFloat(result[0]?.totalExpenses ?? "0") };
}

export async function insertExpense(expense: typeof expenses.$inferInsert) {
  const db = await getDb();
  if (!db) return;
  await db.insert(expenses).values(expense);
}

export async function updateExpense(id: number, userId: number, data: Partial<typeof expenses.$inferInsert>) {
  const db = await getDb();
  if (!db) return;
  await db.update(expenses).set(data).where(and(eq(expenses.id, id), eq(expenses.userId, userId)));
}

export async function deleteExpense(id: number, userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(expenses).where(and(eq(expenses.id, id), eq(expenses.userId, userId)));
}

// ─── Expense Categories ───────────────────────────────────────────────────────
export async function getExpenseCategories(userId: number): Promise<ExpenseCategory[]> {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(expenseCategories)
    .where(eq(expenseCategories.userId, userId))
    .orderBy(expenseCategories.name);
}

export async function seedDefaultCategories(userId: number) {
  const db = await getDb();
  if (!db) return;
  const defaults = [
    { name: "Supplies", color: "#22c55e" },
    { name: "Office Supplies", color: "#3b82f6" },
    { name: "Payroll", color: "#f59e0b" },
    { name: "Warehouse Space", color: "#8b5cf6" },
    { name: "Inventory", color: "#06b6d4" },
    { name: "Gas", color: "#f97316" },
    { name: "Software", color: "#ec4899" },
    { name: "Shipping", color: "#14b8a6" },
    { name: "Advertising", color: "#ef4444" },
    { name: "Other", color: "#6b7280" },
  ];
  for (const cat of defaults) {
    await db
      .insert(expenseCategories)
      .values({ userId, name: cat.name, color: cat.color, isDefault: true })
      .onDuplicateKeyUpdate({ set: { name: cat.name } });
  }
}

// ─── Import Jobs ──────────────────────────────────────────────────────────────
export async function createImportJob(userId: number, type: typeof importJobs.$inferInsert["type"], fileName?: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(importJobs).values({ userId, type, fileName });
  return result[0];
}

export async function updateImportJob(id: number, data: Partial<typeof importJobs.$inferInsert>) {
  const db = await getDb();
  if (!db) return;
  await db.update(importJobs).set(data).where(eq(importJobs.id, id));
}

export async function getImportJobs(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(importJobs)
    .where(eq(importJobs.userId, userId))
    .orderBy(desc(importJobs.createdAt))
    .limit(20);
}

// ─── Demo Data Seeding ────────────────────────────────────────────────────────
export async function seedDemoData(userId: number) {
  const db = await getDb();
  if (!db) return;

  // Seed categories
  await seedDefaultCategories(userId);

  // Get category IDs
  const cats = await getExpenseCategories(userId);
  const catMap = Object.fromEntries(cats.map((c) => [c.name, c.id]));

  // Seed 90 days of demo orders
  const now = new Date();
  const demoOrders: (typeof orders.$inferInsert)[] = [];
  for (let i = 89; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dailyCount = Math.floor(Math.random() * 8) + 2;
    for (let j = 0; j < dailyCount; j++) {
      const orderTotal = parseFloat((Math.random() * 150 + 20).toFixed(2));
      const shipping = parseFloat((Math.random() * 12 + 3).toFixed(2));
      demoOrders.push({
        userId,
        channel: "walmart",
        externalOrderId: `DEMO-${Date.now()}-${i}-${j}`,
        orderDate: date,
        status: "delivered",
        orderTotal: orderTotal.toString(),
        customerPaidShipping: shipping.toString(),
        tax: (orderTotal * 0.08).toFixed(2),
        currency: "USD",
      });
    }
  }
  // Insert in batches of 50
  for (let i = 0; i < demoOrders.length; i += 50) {
    await db.insert(orders).values(demoOrders.slice(i, i + 50));
  }

  // Seed demo expenses
  const expenseTemplates = [
    { desc: "Amazon FBA Supplies", cat: "Supplies", amount: [120, 350] },
    { desc: "Shipping Labels", cat: "Shipping", amount: [80, 200] },
    { desc: "Google Ads", cat: "Advertising", amount: [200, 600] },
    { desc: "Shopify/Software Subscription", cat: "Software", amount: [29, 99] },
    { desc: "Warehouse Rent", cat: "Warehouse Space", amount: [800, 1200] },
    { desc: "Office Supplies", cat: "Office Supplies", amount: [30, 80] },
    { desc: "Gas & Fuel", cat: "Gas", amount: [60, 150] },
    { desc: "Inventory Purchase", cat: "Inventory", amount: [500, 2000] },
  ];

  const demoExpenses: (typeof expenses.$inferInsert)[] = [];
  for (let i = 89; i >= 0; i -= 7) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const template = expenseTemplates[Math.floor(Math.random() * expenseTemplates.length)];
    const [min, max] = template.amount;
    const amount = parseFloat((Math.random() * (max - min) + min).toFixed(2));
    demoExpenses.push({
      userId,
      categoryId: catMap[template.cat] ?? null,
      description: template.desc,
      amount: amount.toString(),
      date,
    });
  }
  if (demoExpenses.length > 0) {
    await db.insert(expenses).values(demoExpenses);
  }

  // Mark demo data seeded
  await upsertUserSettings(userId, { hasDemoData: true });
}
