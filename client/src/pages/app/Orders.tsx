import { useState } from "react";
import { ShoppingCart, Search, Filter, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import AppLayout from "@/components/AppLayout";

const fmt$ = (v: string | number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(v));

const statusColors: Record<string, string> = {
  delivered: "bg-emerald-500/15 text-emerald-400",
  shipped: "bg-blue-500/15 text-blue-400",
  created: "bg-yellow-500/15 text-yellow-400",
  acknowledged: "bg-purple-500/15 text-purple-400",
  cancelled: "bg-red-500/15 text-red-400",
  refunded: "bg-orange-500/15 text-orange-400",
};

export default function Orders() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const limit = 50;

  const ordersQuery = trpc.orders.list.useQuery({
    limit,
    offset: page * limit,
  });

  const orders = ordersQuery.data?.list ?? [];
  const total = ordersQuery.data?.total ?? 0;

  const filtered = orders.filter(
    (o) =>
      !search ||
      o.externalOrderId.toLowerCase().includes(search.toLowerCase()) ||
      o.status.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout title="Orders">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">
              {total.toLocaleString()} total orders imported
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search orders..."
                className="pl-8 bg-input border-border/60 h-9 text-sm w-48"
              />
            </div>
            <Button
              size="sm"
              variant="outline"
              className="border-border/60"
              onClick={() => ordersQuery.refetch()}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${ordersQuery.isFetching ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-card border border-border/60 rounded-2xl overflow-hidden">
          {ordersQuery.isLoading ? (
            <div className="flex items-center justify-center py-16">
              <RefreshCw className="w-5 h-5 text-primary animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ShoppingCart className="w-10 h-10 text-muted-foreground/40 mb-3" />
              <p className="text-sm font-medium text-foreground mb-1">No orders yet</p>
              <p className="text-xs text-muted-foreground">
                Connect your Walmart account and sync orders to see them here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/60 bg-secondary/30">
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Order ID</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Date</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground">Total</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground">Shipping</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Status</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Channel</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {filtered.map((order) => (
                    <tr key={order.id} className="hover:bg-secondary/20 transition-colors">
                      <td className="py-3 px-4 font-mono text-xs text-foreground">{order.externalOrderId}</td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {new Date(order.orderDate).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-foreground">{fmt$(order.orderTotal)}</td>
                      <td className="py-3 px-4 text-right text-primary">{fmt$(order.customerPaidShipping)}</td>
                      <td className="py-3 px-4">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${statusColors[order.status] ?? "bg-secondary text-muted-foreground"}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-xs text-muted-foreground capitalize">{order.channel}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {total > limit && (
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Showing {page * limit + 1}–{Math.min((page + 1) * limit, total)} of {total}
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page === 0}
                onClick={() => setPage(page - 1)}
                className="border-border/60"
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={(page + 1) * limit >= total}
                onClick={() => setPage(page + 1)}
                className="border-border/60"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
