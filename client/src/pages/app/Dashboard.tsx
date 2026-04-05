import { useState, useMemo } from "react";
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Truck,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  ShoppingCart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import AppLayout from "@/components/AppLayout";
import { toast } from "sonner";

// ─── Types ────────────────────────────────────────────────────────────────────
type Filter = "7d" | "30d" | "90d" | "1yr";
type GroupBy = "daily" | "weekly" | "monthly";

// ─── Color Palette ────────────────────────────────────────────────────────────
const COLORS = {
  green: "#4ade80",
  teal: "#2dd4bf",
  amber: "#fbbf24",
  purple: "#a78bfa",
  red: "#f87171",
  blue: "#60a5fa",
  orange: "#fb923c",
  pink: "#f472b6",
  cyan: "#22d3ee",
  gray: "#6b7280",
};

const PIE_COLORS = [
  COLORS.green, COLORS.teal, COLORS.amber, COLORS.purple,
  COLORS.red, COLORS.blue, COLORS.orange, COLORS.pink,
];

// ─── Formatters ───────────────────────────────────────────────────────────────
const fmt$ = (v: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v);

const fmtShort = (v: number) => {
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `$${(v / 1_000).toFixed(1)}K`;
  return `$${v.toFixed(0)}`;
};

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-popover border border-border/80 rounded-xl p-3 shadow-xl text-xs min-w-[140px]">
      <p className="text-muted-foreground mb-2 font-medium">{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center justify-between gap-4 mb-1">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
            <span className="text-muted-foreground capitalize">{p.name}</span>
          </div>
          <span className="font-semibold text-foreground">{fmtShort(p.value)}</span>
        </div>
      ))}
    </div>
  );
};

const PieTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="bg-popover border border-border/80 rounded-xl p-3 shadow-xl text-xs">
      <p className="font-semibold text-foreground mb-1">{d.name}</p>
      <p className="text-primary font-bold">{fmt$(d.value)}</p>
      <p className="text-muted-foreground">{d.payload.percent?.toFixed(1)}%</p>
    </div>
  );
};

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KpiCard({
  label,
  value,
  pct,
  icon: Icon,
  color = "green",
}: {
  label: string;
  value: string;
  pct: number | null;
  icon: React.ElementType;
  color?: string;
}) {
  const isUp = pct !== null && pct >= 0;
  return (
    <div className="bg-card border border-border/60 rounded-2xl p-5 card-hover">
      <div className="flex items-start justify-between mb-3">
        <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center">
          <Icon className="w-4 h-4 text-primary" />
        </div>
        {pct !== null && (
          <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
            isUp ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"
          }`}>
            {isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {Math.abs(pct)}%
          </div>
        )}
      </div>
      <p className="text-2xl font-display font-bold text-foreground mb-1">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
      {pct !== null && (
        <p className="text-xs text-muted-foreground mt-1">vs previous period</p>
      )}
    </div>
  );
}

// ─── Chart Card Wrapper ───────────────────────────────────────────────────────
function ChartCard({ title, subtitle, children, action }: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-card border border-border/60 rounded-2xl p-5 sm:p-6">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h3 className="font-display font-semibold text-foreground">{title}</h3>
          {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

// ─── Demo Data Generator ──────────────────────────────────────────────────────
function generateDemoData(filter: Filter, groupBy: GroupBy) {
  const days = filter === "7d" ? 7 : filter === "30d" ? 30 : filter === "90d" ? 90 : 365;
  const now = new Date();
  const data = [];

  const step = groupBy === "monthly" ? 30 : groupBy === "weekly" ? 7 : 1;
  const points = Math.ceil(days / step);

  for (let i = points - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i * step);

    const base = 1200 + Math.sin(i * 0.3) * 300;
    const revenue = parseFloat((base + Math.random() * 400).toFixed(2));
    const expenses = parseFloat((revenue * (0.35 + Math.random() * 0.15)).toFixed(2));
    const shipping = parseFloat((revenue * (0.06 + Math.random() * 0.04)).toFixed(2));

    let label: string;
    if (groupBy === "monthly") {
      label = date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
    } else if (groupBy === "weekly") {
      label = `W${Math.ceil(date.getDate() / 7)} ${date.toLocaleDateString("en-US", { month: "short" })}`;
    } else {
      label = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }

    data.push({
      date: label,
      revenue,
      expenses,
      shipping,
      net: parseFloat((revenue - expenses).toFixed(2)),
      orders: Math.floor(Math.random() * 15) + 3,
    });
  }
  return data;
}

function generateDemoExpenseBreakdown() {
  return [
    { name: "Inventory", value: 4200, color: COLORS.teal },
    { name: "Advertising", value: 2800, color: COLORS.amber },
    { name: "Shipping", value: 1900, color: COLORS.green },
    { name: "Software", value: 890, color: COLORS.purple },
    { name: "Warehouse", value: 1200, color: COLORS.blue },
    { name: "Supplies", value: 650, color: COLORS.orange },
    { name: "Payroll", value: 3100, color: COLORS.pink },
    { name: "Other", value: 420, color: COLORS.gray },
  ];
}

function generateDemoCategoryTrends(filter: Filter) {
  const months = filter === "7d" ? 4 : filter === "30d" ? 6 : filter === "90d" ? 8 : 12;
  const cats = ["Inventory", "Advertising", "Shipping", "Software", "Warehouse"];
  const data = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleDateString("en-US", { month: "short" });
    const row: Record<string, any> = { month: label };
    for (const cat of cats) {
      row[cat] = Math.floor(Math.random() * 1500) + 300;
    }
    data.push(row);
  }
  return data;
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const [filter, setFilter] = useState<Filter>("30d");
  const [groupBy, setGroupBy] = useState<GroupBy>("daily");

  // Try to load real data, fall back to demo
  const kpisQuery = trpc.dashboard.kpis.useQuery({ filter }, { retry: 1 });
  const revenueQuery = trpc.dashboard.revenueChart.useQuery({ filter, groupBy }, { retry: 1 });
  const expenseBreakdownQuery = trpc.dashboard.expenseBreakdown.useQuery({ filter }, { retry: 1 });

  const seedMutation = trpc.settings.seedDemo.useMutation({
    onSuccess: () => {
      toast.success("Demo data loaded! Refreshing charts...");
      kpisQuery.refetch();
      revenueQuery.refetch();
      expenseBreakdownQuery.refetch();
    },
  });

  // Determine if we have real data or should show demo
  const hasRealData = !kpisQuery.isError && (kpisQuery.data?.orderCount ?? 0) > 0;

  // Chart data — use real if available, demo otherwise
  const chartData = useMemo(() => {
    if (hasRealData && revenueQuery.data?.length) return revenueQuery.data;
    return generateDemoData(filter, groupBy);
  }, [hasRealData, revenueQuery.data, filter, groupBy]);

  const expenseData = useMemo(() => {
    if (hasRealData && expenseBreakdownQuery.data?.length) return expenseBreakdownQuery.data;
    return generateDemoExpenseBreakdown();
  }, [hasRealData, expenseBreakdownQuery.data]);

  const categoryTrends = useMemo(() => generateDemoCategoryTrends(filter), [filter]);

  // KPI values
  const kpis = kpisQuery.data;
  const totalRevenue = hasRealData ? kpis?.totalRevenue ?? 0 : chartData.reduce((s, d) => s + d.revenue, 0);
  const totalShipping = hasRealData ? kpis?.totalShipping ?? 0 : chartData.reduce((s, d) => s + d.shipping, 0);
  const totalExpenses = hasRealData ? kpis?.totalExpenses ?? 0 : expenseData.reduce((s: number, d: any) => s + d.value, 0);
  const netProfit = hasRealData ? kpis?.netProfit ?? 0 : totalRevenue - totalExpenses;

  const filterBtns: { label: string; value: Filter }[] = [
    { label: "7D", value: "7d" },
    { label: "30D", value: "30d" },
    { label: "90D", value: "90d" },
    { label: "1YR", value: "1yr" },
  ];

  const groupBtns: { label: string; value: GroupBy }[] = [
    { label: "Daily", value: "daily" },
    { label: "Weekly", value: "weekly" },
    { label: "Monthly", value: "monthly" },
  ];

  // Pie chart with percentage
  const expenseTotal = expenseData.reduce((s: number, d: any) => s + d.value, 0);
  const expenseWithPct = expenseData.map((d: any) => ({
    ...d,
    percent: expenseTotal > 0 ? (d.value / expenseTotal) * 100 : 0,
  }));

  return (
    <AppLayout title="Dashboard">
      {/* Demo Banner */}
      {!hasRealData && (
        <div className="mb-5 flex items-center justify-between gap-3 bg-primary/10 border border-primary/20 rounded-xl px-4 py-3">
          <p className="text-sm text-foreground">
            <span className="font-semibold text-primary">Demo Mode</span> — Showing sample data.{" "}
            <span className="text-muted-foreground">Connect your Walmart account to see real numbers.</span>
          </p>
          <Button
            size="sm"
            variant="outline"
            className="flex-shrink-0 border-primary/30 text-primary hover:bg-primary/10"
            onClick={() => seedMutation.mutate()}
            disabled={seedMutation.isPending}
          >
            {seedMutation.isPending ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1.5" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            )}
            Load Demo Data
          </Button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <div className="flex items-center gap-1 bg-secondary/60 rounded-lg p-1">
          {filterBtns.map((btn) => (
            <button
              key={btn.value}
              onClick={() => setFilter(btn.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                filter === btn.value
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard
          label="Total Revenue"
          value={fmt$(totalRevenue)}
          pct={kpis?.revenuePct ?? null}
          icon={DollarSign}
        />
        <KpiCard
          label="Customer Shipping"
          value={fmt$(totalShipping)}
          pct={kpis?.shippingPct ?? null}
          icon={Truck}
        />
        <KpiCard
          label="Total Expenses"
          value={fmt$(totalExpenses)}
          pct={kpis?.expensesPct ?? null}
          icon={Receipt}
        />
        <KpiCard
          label="Est. Net Profit"
          value={fmt$(netProfit)}
          pct={kpis?.netProfitPct ?? null}
          icon={TrendingUp}
        />
      </div>

      {/* Revenue Trend Chart (Full Width) */}
      <div className="mb-5">
        <ChartCard
          title="Revenue Trend"
          subtitle="Gross revenue over time"
          action={
            <div className="flex items-center gap-1 bg-secondary/60 rounded-lg p-1">
              {groupBtns.map((btn) => (
                <button
                  key={btn.value}
                  onClick={() => setGroupBy(btn.value)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                    groupBy === btn.value
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          }
        >
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.green} stopOpacity={0.25} />
                  <stop offset="95%" stopColor={COLORS.green} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.015 160)" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fill: "oklch(0.55 0.02 160)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: "oklch(0.55 0.02 160)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={fmtShort}
                width={55}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke={COLORS.green}
                strokeWidth={2.5}
                fill="url(#revenueGrad)"
                dot={false}
                activeDot={{ r: 5, fill: COLORS.green, strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Profit vs Expenses Chart */}
      <div className="mb-5">
        <ChartCard
          title="Profit vs Expenses"
          subtitle="Revenue, expenses, and estimated net profit over time"
        >
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="netGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.teal} stopOpacity={0.15} />
                  <stop offset="95%" stopColor={COLORS.teal} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.015 160)" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fill: "oklch(0.55 0.02 160)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: "oklch(0.55 0.02 160)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={fmtShort}
                width={55}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: "12px", color: "oklch(0.55 0.02 160)", paddingTop: "12px" }}
                formatter={(value) => <span style={{ color: "oklch(0.75 0.02 160)" }}>{value}</span>}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke={COLORS.green}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="expenses"
                stroke={COLORS.red}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="net"
                stroke={COLORS.teal}
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 4 }}
                strokeDasharray="0"
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Bottom Row: Donut + Category Bar + Order Volume */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Expense Breakdown Donut */}
        <ChartCard title="Expense Breakdown" subtitle="By category">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={expenseWithPct}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={95}
                paddingAngle={2}
                dataKey="value"
              >
                {expenseWithPct.map((entry: any, index: number) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color ?? PIE_COLORS[index % PIE_COLORS.length]}
                    stroke="transparent"
                  />
                ))}
              </Pie>
              <Tooltip content={<PieTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          {/* Legend */}
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 mt-2">
            {expenseWithPct.slice(0, 6).map((item: any, i: number) => (
              <div key={item.name} className="flex items-center gap-1.5 text-xs">
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: item.color ?? PIE_COLORS[i % PIE_COLORS.length] }}
                />
                <span className="text-muted-foreground truncate">{item.name}</span>
                <span className="text-foreground font-medium ml-auto">{item.percent?.toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </ChartCard>

        {/* Category Spend Trends Stacked Bar */}
        <ChartCard title="Category Spend Trends" subtitle="Monthly breakdown by category">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={categoryTrends} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.015 160)" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fill: "oklch(0.55 0.02 160)", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "oklch(0.55 0.02 160)", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={fmtShort}
                width={45}
              />
              <Tooltip content={<CustomTooltip />} />
              {["Inventory", "Advertising", "Shipping", "Software", "Warehouse"].map((cat, i) => (
                <Bar
                  key={cat}
                  dataKey={cat}
                  stackId="a"
                  fill={PIE_COLORS[i]}
                  radius={i === 4 ? [3, 3, 0, 0] : [0, 0, 0, 0]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Order Volume Bar Chart */}
        <ChartCard title="Order Volume" subtitle="Number of orders per period">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="orderGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.purple} stopOpacity={0.9} />
                  <stop offset="95%" stopColor={COLORS.purple} stopOpacity={0.4} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.015 160)" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fill: "oklch(0.55 0.02 160)", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: "oklch(0.55 0.02 160)", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                width={30}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  return (
                    <div className="bg-popover border border-border/80 rounded-xl p-3 shadow-xl text-xs">
                      <p className="text-muted-foreground mb-1">{label}</p>
                      <p className="font-bold text-foreground">{payload[0].value} orders</p>
                    </div>
                  );
                }}
              />
              <Bar
                dataKey="orders"
                fill="url(#orderGrad)"
                radius={[3, 3, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </AppLayout>
  );
}
