import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// ─── Mock DB helpers ──────────────────────────────────────────────────────────
vi.mock("./db", () => ({
  getRevenueStats: vi.fn().mockResolvedValue({
    totalRevenue: 5000,
    totalShipping: 200,
    orderCount: 50,
  }),
  getExpenseStats: vi.fn().mockResolvedValue({
    totalExpenses: 1500,
  }),
  getOrders: vi.fn().mockResolvedValue([
    {
      id: 1,
      externalOrderId: "WM-001",
      orderDate: new Date("2026-03-01"),
      orderTotal: "120.00",
      customerPaidShipping: "9.99",
      status: "delivered",
      channel: "walmart",
    },
  ]),
  getOrderCount: vi.fn().mockResolvedValue(1),
  getExpenses: vi.fn().mockResolvedValue([
    {
      id: 1,
      description: "Facebook Ads",
      amount: "300.00",
      date: new Date("2026-03-05"),
      categoryId: null,
      vendor: null,
      notes: null,
    },
  ]),
  getExpenseCategories: vi.fn().mockResolvedValue([
    { id: 1, name: "Advertising", color: "#f59e0b" },
  ]),
  insertExpense: vi.fn().mockResolvedValue(undefined),
  updateExpense: vi.fn().mockResolvedValue(undefined),
  deleteExpense: vi.fn().mockResolvedValue(undefined),
  createImportJob: vi.fn().mockResolvedValue([{ insertId: 1 }]),
  updateImportJob: vi.fn().mockResolvedValue(undefined),
  getImportJobs: vi.fn().mockResolvedValue([]),
  getUserSettings: vi.fn().mockResolvedValue({ hasDemoData: false, walmartConnected: false }),
  upsertUserSettings: vi.fn().mockResolvedValue(undefined),
  getWalmartConnection: vi.fn().mockResolvedValue(null),
  upsertWalmartConnection: vi.fn().mockResolvedValue(undefined),
  updateWalmartSyncTime: vi.fn().mockResolvedValue(undefined),
  insertOrders: vi.fn().mockResolvedValue(undefined),
  seedDemoData: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("./walmartTokenService", () => ({
  getWalmartAccessToken: vi.fn().mockResolvedValue("mock-token"),
  fetchWalmartOrders: vi.fn().mockResolvedValue([]),
}));

// ─── Context factory ──────────────────────────────────────────────────────────
function makeCtx(overrides: Partial<TrpcContext> = {}): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      email: "test@example.com",
      name: "Test User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
    ...overrides,
  };
}

// ─── auth ─────────────────────────────────────────────────────────────────────
describe("auth", () => {
  it("me returns the current user", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).toMatchObject({ id: 1, email: "test@example.com" });
  });

  it("logout clears the session cookie", async () => {
    const clearedCookies: string[] = [];
    const ctx = makeCtx({
      res: {
        clearCookie: (name: string) => clearedCookies.push(name),
      } as unknown as TrpcContext["res"],
    });
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
    expect(clearedCookies).toHaveLength(1);
  });
});

// ─── dashboard ────────────────────────────────────────────────────────────────
describe("dashboard.kpis", () => {
  it("returns KPI metrics with percentage changes", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.dashboard.kpis({ filter: "30d" });
    expect(result.totalRevenue).toBe(5000);
    expect(result.totalShipping).toBe(200);
    expect(result.totalExpenses).toBe(1500);
    expect(result.netProfit).toBe(3500);
    expect(result.orderCount).toBe(50);
  });

  it("accepts 7d filter", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.dashboard.kpis({ filter: "7d" });
    expect(typeof result.totalRevenue).toBe("number");
  });
});

describe("dashboard.revenueChart", () => {
  it("returns grouped chart data", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.dashboard.revenueChart({ filter: "30d", groupBy: "daily" });
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("dashboard.expenseBreakdown", () => {
  it("returns expense breakdown by category", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.dashboard.expenseBreakdown({ filter: "30d" });
    expect(Array.isArray(result)).toBe(true);
  });
});

// ─── orders ──────────────────────────────────────────────────────────────────
describe("orders.list", () => {
  it("returns paginated orders", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.orders.list({ limit: 50, offset: 0 });
    expect(result.list).toHaveLength(1);
    expect(result.list[0].externalOrderId).toBe("WM-001");
  });
});

// ─── expenses ─────────────────────────────────────────────────────────────────
describe("expenses.list", () => {
  it("returns expense list", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.expenses.list({ limit: 50, offset: 0 });
    expect(Array.isArray(result)).toBe(true);
    expect(result[0].description).toBe("Facebook Ads");
  });
});

describe("expenses.create", () => {
  it("creates an expense successfully", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.expenses.create({
      description: "Test Expense",
      amount: 99.99,
      date: "2026-03-15",
    });
    expect(result.success).toBe(true);
  });
});

describe("expenses.delete", () => {
  it("deletes an expense successfully", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.expenses.delete({ id: 1 });
    expect(result.success).toBe(true);
  });
});

describe("expenses.importCsv", () => {
  it("imports CSV rows and returns processed count", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.expenses.importCsv({
      rows: [
        { description: "Ad Spend", amount: 150, date: "2026-03-10", category: "Advertising" },
        { description: "Shipping Labels", amount: 45.5, date: "2026-03-12" },
      ],
    });
    expect(result.success).toBe(true);
    expect(result.processed).toBe(2);
  });
});

// ─── walmart ─────────────────────────────────────────────────────────────────
describe("walmart.getConnection", () => {
  it("returns null when no connection exists", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.walmart.getConnection();
    expect(result).toBeNull();
  });
});

// ─── reports ─────────────────────────────────────────────────────────────────
describe("reports.summary", () => {
  it("returns P&L summary for the period", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.reports.summary({ filter: "30d" });
    expect(result.totalRevenue).toBe(5000);
    expect(result.totalExpenses).toBe(1500);
    expect(result.netProfit).toBe(3500);
    expect(result.orderCount).toBe(50);
  });
});

describe("reports.exportCsv", () => {
  it("exports orders as CSV rows", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.reports.exportCsv({ filter: "30d", type: "orders" });
    expect(result.type).toBe("orders");
    expect(Array.isArray(result.rows)).toBe(true);
  });

  it("exports expenses as CSV rows", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.reports.exportCsv({ filter: "30d", type: "expenses" });
    expect(result.type).toBe("expenses");
  });

  it("exports summary as CSV rows", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.reports.exportCsv({ filter: "30d", type: "summary" });
    expect(result.type).toBe("summary");
    expect(result.rows).toHaveLength(1);
  });
});

// ─── settings ─────────────────────────────────────────────────────────────────
describe("settings", () => {
  it("returns user settings", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.settings.get();
    expect(result).toMatchObject({ hasDemoData: false });
  });

  it("seeds demo data successfully", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.settings.seedDemo();
    expect(result.success).toBe(true);
  });

  it("returns import jobs list", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.settings.importJobs();
    expect(Array.isArray(result)).toBe(true);
  });
});


// ─── auth email signup/login ─────────────────────────────────────────────────
describe("auth.emailSignup", () => {
  it("creates a session and returns success", async () => {
    const ctx = makeCtx({
      res: {
        setHeader: vi.fn(),
        clearCookie: vi.fn(),
      } as unknown as TrpcContext["res"],
    });
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.emailSignup({ email: "test@example.com", password: "password123" });
    expect(result.success).toBe(true);
  });
});

describe("auth.emailLogin", () => {
  it("creates a session and returns success", async () => {
    const ctx = makeCtx({
      res: {
        setHeader: vi.fn(),
        clearCookie: vi.fn(),
      } as unknown as TrpcContext["res"],
    });
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.emailLogin({ email: "test@example.com", password: "password123" });
    expect(result.success).toBe(true);
  });
});
