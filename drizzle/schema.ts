import {
  bigint,
  boolean,
  decimal,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

// ─── Users ───────────────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Workspaces ───────────────────────────────────────────────────────────────
export const workspaces = mysqlTable("workspaces", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  plan: mysqlEnum("plan", ["starter", "growth", "scale", "enterprise"]).default("starter").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Workspace = typeof workspaces.$inferSelect;

// ─── Walmart Connection ───────────────────────────────────────────────────────
export const walmartConnections = mysqlTable("walmart_connections", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  clientId: varchar("clientId", { length: 512 }).notNull(),
  clientSecretEncrypted: varchar("clientSecretEncrypted", { length: 1024 }).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  lastSyncAt: timestamp("lastSyncAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type WalmartConnection = typeof walmartConnections.$inferSelect;

// ─── Walmart Token Cache ──────────────────────────────────────────────────────
export const walmartTokenCache = mysqlTable("walmart_token_cache", {
  id: int("id").autoincrement().primaryKey(),
  connectionId: int("connectionId").notNull(),
  accessToken: text("accessToken").notNull(),
  tokenType: varchar("tokenType", { length: 64 }).default("Bearer"),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type WalmartTokenCache = typeof walmartTokenCache.$inferSelect;

// ─── Orders ───────────────────────────────────────────────────────────────────
export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  channel: mysqlEnum("channel", ["walmart", "amazon", "ebay", "etsy", "shopify", "other"]).default("walmart").notNull(),
  externalOrderId: varchar("externalOrderId", { length: 255 }).notNull(),
  orderDate: timestamp("orderDate").notNull(),
  status: mysqlEnum("status", ["created", "acknowledged", "shipped", "delivered", "cancelled", "refunded"]).default("created").notNull(),
  orderTotal: decimal("orderTotal", { precision: 12, scale: 2 }).notNull().default("0.00"),
  customerPaidShipping: decimal("customerPaidShipping", { precision: 12, scale: 2 }).notNull().default("0.00"),
  tax: decimal("tax", { precision: 12, scale: 2 }).notNull().default("0.00"),
  currency: varchar("currency", { length: 8 }).default("USD").notNull(),
  rawData: text("rawData"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Order = typeof orders.$inferSelect;

// ─── Expense Categories ───────────────────────────────────────────────────────
export const expenseCategories = mysqlTable("expense_categories", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  color: varchar("color", { length: 20 }).default("#22c55e"),
  isDefault: boolean("isDefault").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ExpenseCategory = typeof expenseCategories.$inferSelect;

// ─── Expenses ─────────────────────────────────────────────────────────────────
export const expenses = mysqlTable("expenses", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  categoryId: int("categoryId"),
  description: varchar("description", { length: 500 }).notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  date: timestamp("date").notNull(),
  vendor: varchar("vendor", { length: 255 }),
  notes: text("notes"),
  importJobId: int("importJobId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Expense = typeof expenses.$inferSelect;

// ─── Import Jobs ──────────────────────────────────────────────────────────────
export const importJobs = mysqlTable("import_jobs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["expenses_csv", "orders_walmart", "orders_amazon"]).notNull(),
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"]).default("pending").notNull(),
  fileName: varchar("fileName", { length: 255 }),
  totalRows: int("totalRows").default(0),
  processedRows: int("processedRows").default(0),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ImportJob = typeof importJobs.$inferSelect;

// ─── Report Snapshots ─────────────────────────────────────────────────────────
export const reportSnapshots = mysqlTable("report_snapshots", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  period: mysqlEnum("period", ["daily", "weekly", "monthly", "quarterly", "yearly"]).notNull(),
  startDate: timestamp("startDate").notNull(),
  endDate: timestamp("endDate").notNull(),
  totalRevenue: decimal("totalRevenue", { precision: 14, scale: 2 }).notNull().default("0.00"),
  totalShipping: decimal("totalShipping", { precision: 14, scale: 2 }).notNull().default("0.00"),
  totalExpenses: decimal("totalExpenses", { precision: 14, scale: 2 }).notNull().default("0.00"),
  netProfit: decimal("netProfit", { precision: 14, scale: 2 }).notNull().default("0.00"),
  orderCount: int("orderCount").default(0),
  snapshotData: text("snapshotData"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ReportSnapshot = typeof reportSnapshots.$inferSelect;

// ─── Demo/Seed Data Flag ──────────────────────────────────────────────────────
export const userSettings = mysqlTable("user_settings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  hasDemoData: boolean("hasDemoData").default(true).notNull(),
  walmartConnected: boolean("walmartConnected").default(false).notNull(),
  timezone: varchar("timezone", { length: 64 }).default("America/New_York"),
  currency: varchar("currency", { length: 8 }).default("USD"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserSettings = typeof userSettings.$inferSelect;
