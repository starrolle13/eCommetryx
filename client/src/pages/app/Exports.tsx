import { useState } from "react";
import { Download, FileText, ShoppingCart, Receipt, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import AppLayout from "@/components/AppLayout";

type Filter = "7d" | "30d" | "90d" | "1yr";
type ExportType = "orders" | "expenses" | "summary";

function downloadCsv(rows: Record<string, any>[], filename: string) {
  if (!rows.length) { toast.error("No data to export."); return; }
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(","),
    ...rows.map((r) =>
      headers.map((h) => {
        const val = r[h] ?? "";
        const str = String(val);
        return str.includes(",") || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str;
      }).join(",")
    ),
  ].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const exportOptions = [
  {
    type: "orders" as ExportType,
    icon: ShoppingCart,
    title: "Orders Export",
    desc: "All Walmart orders including order ID, date, total, shipping, and status.",
    filename: "ecommetryx-orders",
  },
  {
    type: "expenses" as ExportType,
    icon: Receipt,
    title: "Expenses Export",
    desc: "All expense records with date, description, amount, and vendor.",
    filename: "ecommetryx-expenses",
  },
  {
    type: "summary" as ExportType,
    icon: FileText,
    title: "P&L Summary Export",
    desc: "Period summary with total revenue, expenses, shipping, and net profit.",
    filename: "ecommetryx-summary",
  },
];

export default function Exports() {
  const [filter, setFilter] = useState<Filter>("30d");
  const [loading, setLoading] = useState<ExportType | null>(null);

  const utils = trpc.useUtils();

  const handleExport = async (type: ExportType, filename: string) => {
    setLoading(type);
    try {
      const data = await utils.reports.exportCsv.fetch({ filter, type });
      downloadCsv(data.rows as Record<string, any>[], `${filename}-${filter}-${new Date().toISOString().slice(0, 10)}.csv`);
      toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} exported successfully.`);
    } catch (err: any) {
      toast.error(`Export failed: ${err.message}`);
    } finally {
      setLoading(null);
    }
  };

  const filterBtns: { label: string; value: Filter }[] = [
    { label: "7 Days", value: "7d" },
    { label: "30 Days", value: "30d" },
    { label: "90 Days", value: "90d" },
    { label: "1 Year", value: "1yr" },
  ];

  return (
    <AppLayout title="Exports">
      <div className="max-w-2xl space-y-6">
        {/* Filter */}
        <div>
          <p className="text-sm text-muted-foreground mb-3">Select the date range for your export:</p>
          <div className="flex items-center gap-1 bg-secondary/60 rounded-lg p-1 w-fit">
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
        </div>

        {/* Export Cards */}
        <div className="space-y-4">
          {exportOptions.map((opt) => (
            <div key={opt.type} className="bg-card border border-border/60 rounded-xl p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center flex-shrink-0">
                <opt.icon className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-foreground text-sm mb-0.5">{opt.title}</h3>
                <p className="text-xs text-muted-foreground">{opt.desc}</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="border-border/60 flex-shrink-0"
                onClick={() => handleExport(opt.type, opt.filename)}
                disabled={loading !== null}
              >
                {loading === opt.type ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1.5" />
                ) : (
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                )}
                Export CSV
              </Button>
            </div>
          ))}
        </div>

        {/* Info */}
        <div className="bg-secondary/40 border border-border/40 rounded-xl p-4 text-xs text-muted-foreground">
          <p className="font-medium text-foreground mb-1">Export Notes</p>
          <ul className="space-y-1">
            <li>• All exports are in CSV format, compatible with Excel, Google Sheets, and accounting software.</li>
            <li>• Date range applies to order date for orders, and expense date for expenses.</li>
            <li>• Exports are generated in real time from your current data.</li>
          </ul>
        </div>
      </div>
    </AppLayout>
  );
}
