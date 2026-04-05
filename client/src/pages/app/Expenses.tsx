import { useState, useRef } from "react";
import { Receipt, Plus, Upload, Trash2, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import AppLayout from "@/components/AppLayout";

const CATEGORIES = [
  "Inventory", "Advertising", "Shipping", "Software", "Warehouse",
  "Supplies", "Payroll", "Fees", "Returns", "Other",
];

const fmt$ = (v: string | number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(v));

const catColors: Record<string, string> = {
  Inventory: "bg-teal-500/15 text-teal-400",
  Advertising: "bg-amber-500/15 text-amber-400",
  Shipping: "bg-green-500/15 text-green-400",
  Software: "bg-purple-500/15 text-purple-400",
  Warehouse: "bg-blue-500/15 text-blue-400",
  Supplies: "bg-orange-500/15 text-orange-400",
  Payroll: "bg-pink-500/15 text-pink-400",
  Fees: "bg-red-500/15 text-red-400",
  Returns: "bg-cyan-500/15 text-cyan-400",
  Other: "bg-secondary text-muted-foreground",
};

export default function Expenses() {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [form, setForm] = useState({
    description: "",
    amount: "",
    category: "Other",
    expenseDate: new Date().toISOString().split("T")[0],
    notes: "",
  });
  const fileRef = useRef<HTMLInputElement>(null);

  const expensesQuery = trpc.expenses.list.useQuery({ limit: 200, offset: 0 });
  const catsQuery = trpc.expenses.categories.useQuery();
  const utils = trpc.useUtils();

  const addMutation = trpc.expenses.create.useMutation({
    onSuccess: () => {
      toast.success("Expense added.");
      setShowForm(false);
      setForm({ description: "", amount: "", category: "Other", expenseDate: new Date().toISOString().split("T")[0], notes: "" });
      utils.expenses.list.invalidate();
      utils.expenses.categories.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = trpc.expenses.delete.useMutation({
    onSuccess: () => {
      toast.success("Expense deleted.");
      utils.expenses.list.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const importMutation = trpc.expenses.importCsv.useMutation({
    onSuccess: (d) => {
      toast.success(`Imported ${d.processed} expenses.`);
      utils.expenses.list.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const lines = text.split('\n').filter(l => l.trim());
      const rows = lines.slice(1).map(line => {
        const cols = line.split(',').map(c => c.trim().replace(/^"|"$/g, ''));
        return {
          description: cols[0] ?? 'Expense',
          amount: parseFloat(cols[1] ?? '0') || 0,
          date: cols[2] ?? new Date().toISOString().split('T')[0],
          category: cols[3] || undefined,
          vendor: cols[4] || undefined,
        };
      }).filter(r => r.amount > 0);
      importMutation.mutate({ rows, fileName: file?.name });
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const cats = catsQuery.data ?? [];
  const catMap = Object.fromEntries(cats.map((c: any) => [c.id, c.name]));
  const expenses = expensesQuery.data ?? [];
  const filtered = expenses.filter((ex: any) => {
    const matchSearch = !search || ex.description.toLowerCase().includes(search.toLowerCase());
    const exCatName = ex.categoryId ? catMap[ex.categoryId] : 'Other';
    const matchCat = filterCat === "all" || exCatName === filterCat;
    return matchSearch && matchCat;
  });

  const total = filtered.reduce((s: number, e: any) => s + Number(e.amount), 0);

  return (
    <AppLayout title="Expenses">
      <div className="space-y-5">
        {/* Header Controls */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search expenses..."
                className="pl-8 bg-input border-border/60 h-9 text-sm w-44"
              />
            </div>
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className="text-xs bg-input border border-border/60 rounded-lg px-2 h-9 text-foreground"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="flex gap-2">
            <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleCsvUpload} />
            <Button
              size="sm"
              variant="outline"
              className="border-border/60"
              onClick={() => fileRef.current?.click()}
              disabled={importMutation.isPending}
            >
              {importMutation.isPending ? <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <Upload className="w-3.5 h-3.5 mr-1.5" />}
              Import CSV
            </Button>
            <Button
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => setShowForm(!showForm)}
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Add Expense
            </Button>
          </div>
        </div>

        {/* CSV Format Hint */}
        <div className="bg-secondary/40 border border-border/40 rounded-xl px-4 py-3 text-xs text-muted-foreground">
          CSV format: <code className="font-mono text-foreground">description, amount, category, date (YYYY-MM-DD), notes</code>
        </div>

        {/* Add Form */}
        {showForm && (
          <div className="bg-card border border-primary/20 rounded-2xl p-5">
            <h3 className="font-display font-semibold text-foreground mb-4">New Expense</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const matchedCat = cats.find((c: any) => c.name === form.category);
                addMutation.mutate({
                  description: form.description,
                  amount: parseFloat(form.amount),
                  date: form.expenseDate,
                  categoryId: matchedCat?.id,
                  notes: form.notes || undefined,
                });
              }}
              className="grid sm:grid-cols-2 gap-4"
            >
              <div className="space-y-1.5">
                <Label className="text-xs text-foreground">Description</Label>
                <Input
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="e.g., Facebook Ads - March"
                  className="bg-input border-border/60 h-9 text-sm"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-foreground">Amount ($)</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  placeholder="0.00"
                  className="bg-input border-border/60 h-9 text-sm"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-foreground">Category</Label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full text-sm bg-input border border-border/60 rounded-lg px-3 h-9 text-foreground"
                >
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-foreground">Date</Label>
                <Input
                  type="date"
                  value={form.expenseDate}
                  onChange={(e) => setForm({ ...form, expenseDate: e.target.value })}
                  className="bg-input border-border/60 h-9 text-sm"
                  required
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs text-foreground">Notes (optional)</Label>
                <Input
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Optional notes..."
                  className="bg-input border-border/60 h-9 text-sm"
                />
              </div>
              <div className="sm:col-span-2 flex gap-2">
                <Button
                  type="submit"
                  size="sm"
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  disabled={addMutation.isPending}
                >
                  {addMutation.isPending ? <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1.5" /> : null}
                  Save Expense
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="border-border/60"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Summary */}
        <div className="flex items-center justify-between bg-card border border-border/60 rounded-xl px-4 py-3">
          <p className="text-sm text-muted-foreground">{filtered.length} expenses</p>
          <p className="text-sm font-semibold text-foreground">Total: <span className="text-primary">{fmt$(total)}</span></p>
        </div>

        {/* Table */}
        <div className="bg-card border border-border/60 rounded-2xl overflow-hidden">
          {expensesQuery.isLoading ? (
            <div className="flex items-center justify-center py-16">
              <RefreshCw className="w-5 h-5 text-primary animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Receipt className="w-10 h-10 text-muted-foreground/40 mb-3" />
              <p className="text-sm font-medium text-foreground mb-1">No expenses yet</p>
              <p className="text-xs text-muted-foreground">Add expenses manually or import a CSV file.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/60 bg-secondary/30">
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Description</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Category</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Date</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground">Amount</th>
                    <th className="py-3 px-4" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {filtered.map((ex: any) => (
                    <tr key={ex.id} className="hover:bg-secondary/20 transition-colors group">
                      <td className="py-3 px-4 text-foreground">{ex.description}</td>
                      <td className="py-3 px-4">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${catColors[ex.categoryId ? catMap[ex.categoryId] : 'Other'] ?? catColors.Other}`}>
                          {ex.categoryId ? catMap[ex.categoryId] : 'Other'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {new Date(ex.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-foreground">{fmt$(ex.amount)}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => deleteMutation.mutate({ id: ex.id })}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
