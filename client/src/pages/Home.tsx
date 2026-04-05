import { Link } from "wouter";
import { ArrowRight, BarChart3, TrendingUp, DollarSign, ShoppingCart, Upload, FileDown, Shield, Zap, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import PublicNav from "@/components/PublicNav";
import PublicFooter from "@/components/PublicFooter";

const features = [
  {
    icon: TrendingUp,
    title: "Revenue Tracking",
    desc: "Real-time Walmart order totals, customer-paid shipping, and daily/weekly/monthly breakdowns.",
  },
  {
    icon: DollarSign,
    title: "Profitability Reports",
    desc: "Compare gross revenue against imported expenses to see your true net profit at a glance.",
  },
  {
    icon: Upload,
    title: "Expense CSV Import",
    desc: "Upload your business expenses in seconds. Categorize, edit, and reassign with ease.",
  },
  {
    icon: ShoppingCart,
    title: "Order Intelligence",
    desc: "Every Walmart order captured — totals, shipping, timestamps, and identifiers normalized for reporting.",
  },
  {
    icon: FileDown,
    title: "CSV Exports",
    desc: "Export filtered reports, orders, or expenses as CSV for your accountant or your own analysis.",
  },
  {
    icon: Shield,
    title: "Secure by Design",
    desc: "Walmart credentials are encrypted server-side. Tokens are cached and regenerated automatically.",
  },
];

const stats = [
  { value: "$2.4M+", label: "Revenue Tracked" },
  { value: "12,000+", label: "Orders Analyzed" },
  { value: "99.9%", label: "Uptime" },
  { value: "< 2s", label: "Dashboard Load" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicNav />

      {/* Hero */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary/8 rounded-full blur-[120px]" />
          <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-primary/5 rounded-full blur-[80px]" />
        </div>

        <div className="container relative">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-medium mb-6">
              <Zap className="w-3 h-3" />
              Walmart Seller Analytics — Now Available
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold leading-[1.08] tracking-tight mb-6">
              Measure what your{" "}
              <span className="gradient-text">eCommerce</span>{" "}
              actually earns.
            </h1>

            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              eCommetryx is the profitability dashboard built for serious Walmart sellers. Track revenue, import expenses, and finally see your real net profit — not just gross sales.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/signup">
                <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl shadow-primary/25 px-8 h-12 text-base">
                  Start Free Trial
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
              <Link href="/features">
                <Button size="lg" variant="outline" className="px-8 h-12 text-base border-border/60 hover:bg-secondary">
                  See Features
                </Button>
              </Link>
            </div>

            <p className="text-xs text-muted-foreground mt-4">No credit card required · 14-day free trial</p>
          </div>

          {/* Dashboard Preview Card */}
          <div className="mt-16 max-w-5xl mx-auto">
            <div className="relative rounded-2xl border border-border/60 bg-card overflow-hidden shadow-2xl shadow-black/40">
              {/* Fake browser bar */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-border/60 bg-secondary/30">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/60" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                  <div className="w-3 h-3 rounded-full bg-green-500/60" />
                </div>
                <div className="flex-1 mx-4 h-6 rounded-md bg-secondary/60 flex items-center px-3">
                  <span className="text-xs text-muted-foreground">app.ecommetryx.com/dashboard</span>
                </div>
              </div>
              {/* Mock Dashboard */}
              <div className="p-6 bg-background">
                {/* KPI Row */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                  {[
                    { label: "Total Revenue", value: "$48,291", pct: "+12.4%", up: true },
                    { label: "Customer Shipping", value: "$3,847", pct: "+8.1%", up: true },
                    { label: "Total Expenses", value: "$18,420", pct: "+3.2%", up: false },
                    { label: "Net Profit", value: "$29,871", pct: "+18.7%", up: true },
                  ].map((kpi) => (
                    <div key={kpi.label} className="bg-card border border-border/60 rounded-xl p-4">
                      <p className="text-xs text-muted-foreground mb-1">{kpi.label}</p>
                      <p className="text-xl font-bold font-display text-foreground">{kpi.value}</p>
                      <p className={`text-xs font-medium mt-1 ${kpi.up ? "text-primary" : "text-destructive"}`}>
                        {kpi.pct} vs last period
                      </p>
                    </div>
                  ))}
                </div>
                {/* Mock Chart */}
                <div className="bg-card border border-border/60 rounded-xl p-4 h-32 flex items-end gap-1">
                  {[40, 55, 45, 70, 65, 80, 75, 90, 85, 95, 88, 100, 92, 85, 78, 88, 95, 92, 98, 85, 90, 95, 88, 92, 96, 88, 94, 90, 96, 100].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-sm"
                      style={{
                        height: `${h}%`,
                        background: `oklch(0.65 0.18 155 / ${0.3 + (h / 100) * 0.7})`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 border-y border-border/40">
        <div className="container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-3xl font-display font-bold text-primary mb-1">{s.value}</p>
                <p className="text-sm text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">
              Everything you need to run a profitable Walmart store
            </h2>
            <p className="text-muted-foreground text-lg">
              From order ingestion to expense tracking — eCommetryx gives you the full financial picture.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => (
              <div key={f.title} className="bg-card border border-border/60 rounded-xl p-6 card-hover">
                <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-foreground mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-primary/10 rounded-full blur-[100px]" />
        </div>
        <div className="container relative text-center">
          <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">
            Ready to see your real profit?
          </h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
            Connect your Walmart Seller account in minutes. No spreadsheets. No guesswork.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/signup">
              <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl shadow-primary/25 px-8 h-12">
                Start Free — No Card Required
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
            <Link href="/pricing">
              <Button size="lg" variant="outline" className="px-8 h-12 border-border/60">
                View Pricing
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
