import { useState } from "react";
import { BarChart3, TrendingUp, DollarSign, ShoppingCart, Receipt, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import AppLayout from "@/components/AppLayout";

const fmt$ = (v: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(v);

type Filter = "7d" | "30d" | "90d" | "1yr";

const filterBtns: { label: string; value: Filter }[] = [
  { label: "7 Days", value: "7d" },
  { label: "30 Days", value: "30d" },
  { label: "90 Days", value: "90d" },
  { label: "1 Year", value: "1yr" },
];

export default function Reports() {
  const [filter, setFilter] = useState<Filter>("30d");

  const summaryQuery = trpc.reports.summary.useQuery({ filter });
  const d = summaryQuery.data;

  const margin = d && d.totalRevenue > 0
    ? ((d.netProfit / d.totalRevenue) * 100).toFixed(1)
    : "0.0";

  return (
    <AppLayout title="Reports">
      <div className="space-y-6">
        {/* Filter */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-secondary/60 rounded-lg p-1">
            {filterBtns.map((btn) => (
              <button
                key={btn.value}
                onClick={() => setFilter(btn.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                  filter === btn.value
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
          {summaryQuery.isFetching && <RefreshCw className="w-3.5 h-3.5 text-muted-foreground animate-spin" />}
        </div>

        {/* Period */}
        {d && (
          <p className="text-xs text-muted-foreground">
            Period: {new Date(d.period.start).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            {" — "}
            {new Date(d.period.end).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </p>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Revenue", value: d ? fmt$(d.totalRevenue) : "—", icon: DollarSign, color: "text-primary" },
            { label: "Customer Shipping", value: d ? fmt$(d.totalShipping) : "—", icon: TrendingUp, color: "text-blue-400" },
            { label: "Total Expenses", value: d ? fmt$(d.totalExpenses) : "—", icon: Receipt, color: "text-red-400" },
            { label: "Net Profit", value: d ? fmt$(d.netProfit) : "—", icon: BarChart3, color: "text-emerald-400" },
          ].map((card) => (
            <div key={card.label} className="bg-card border border-border/60 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <card.icon className={`w-4 h-4 ${card.color}`} />
                <p className="text-xs text-muted-foreground">{card.label}</p>
              </div>
              <p className="text-2xl font-display font-bold text-foreground">{card.value}</p>
            </div>
          ))}
        </div>

        {/* Metrics */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-card border border-border/60 rounded-xl p-5">
            <p className="text-xs text-muted-foreground mb-1">Total Orders</p>
            <p className="text-2xl font-display font-bold text-foreground">{d?.orderCount?.toLocaleString() ?? "—"}</p>
          </div>
          <div className="bg-card border border-border/60 rounded-xl p-5">
            <p className="text-xs text-muted-foreground mb-1">Net Margin</p>
            <p className={`text-2xl font-display font-bold ${Number(margin) >= 0 ? "text-primary" : "text-destructive"}`}>
              {margin}%
            </p>
          </div>
          <div className="bg-card border border-border/60 rounded-xl p-5">
            <p className="text-xs text-muted-foreground mb-1">Avg. Order Value</p>
            <p className="text-2xl font-display font-bold text-foreground">
              {d && d.orderCount > 0 ? fmt$(d.totalRevenue / d.orderCount) : "—"}
            </p>
          </div>
        </div>

        {/* Orders Table Preview */}
        {d && d.orders.length > 0 && (
          <div className="bg-card border border-border/60 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-border/60">
              <h3 className="font-display font-semibold text-foreground text-sm">
                Orders in Period ({d.orders.length})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/60 bg-secondary/30">
                    <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground">Order ID</th>
                    <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground">Date</th>
                    <th className="text-right py-2.5 px-4 text-xs font-medium text-muted-foreground">Total</th>
                    <th className="text-right py-2.5 px-4 text-xs font-medium text-muted-foreground">Shipping</th>
                    <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {d.orders.slice(0, 20).map((o: any) => (
                    <tr key={o.id} className="hover:bg-secondary/20 transition-colors">
                      <td className="py-2.5 px-4 font-mono text-xs text-foreground">{o.externalOrderId}</td>
                      <td className="py-2.5 px-4 text-muted-foreground text-xs">
                        {new Date(o.orderDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </td>
                      <td className="py-2.5 px-4 text-right font-semibold text-foreground">{fmt$(o.orderTotal)}</td>
                      <td className="py-2.5 px-4 text-right text-primary">{fmt$(o.customerPaidShipping)}</td>
                      <td className="py-2.5 px-4">
                        <span className="text-xs text-muted-foreground capitalize">{o.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {d.orders.length > 20 && (
              <div className="px-5 py-3 border-t border-border/60">
                <p className="text-xs text-muted-foreground">Showing 20 of {d.orders.length} orders. Export CSV to see all.</p>
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {!summaryQuery.isLoading && (!d || d.orderCount === 0) && (
          <div className="flex flex-col items-center justify-center py-16 text-center bg-card border border-border/60 rounded-2xl">
            <BarChart3 className="w-10 h-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm font-medium text-foreground mb-1">No data for this period</p>
            <p className="text-xs text-muted-foreground">Connect your Walmart account and sync orders to generate reports.</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
