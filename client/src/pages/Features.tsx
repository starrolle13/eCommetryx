import { Link } from "wouter";
import { BarChart3, TrendingUp, DollarSign, ShoppingCart, Upload, FileDown, Shield, Zap, RefreshCw, PieChart, Filter, Smartphone, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import PublicNav from "@/components/PublicNav";
import PublicFooter from "@/components/PublicFooter";

const featureSections = [
  {
    icon: TrendingUp,
    title: "Revenue Intelligence",
    subtitle: "Know exactly what you earned — and when.",
    features: [
      "Walmart order totals imported automatically via Marketplace API",
      "Customer-paid shipping captured separately for clean margin math",
      "Daily, weekly, monthly, quarterly, and yearly breakdowns",
      "Order volume tracking with trend analysis",
    ],
  },
  {
    icon: DollarSign,
    title: "Profitability Engine",
    subtitle: "Revenue minus expenses equals truth.",
    features: [
      "Side-by-side revenue vs. expense comparison charts",
      "Estimated net profit calculated in real time",
      "Period-over-period percentage change indicators",
      "Gross margin and net margin visibility",
    ],
  },
  {
    icon: Upload,
    title: "Expense Management",
    subtitle: "Import, categorize, and control your costs.",
    features: [
      "CSV import for all business expenses",
      "10 default categories: supplies, shipping, ads, software, and more",
      "Manual expense entry and inline editing",
      "Category reassignment and date-based filtering",
    ],
  },
  {
    icon: BarChart3,
    title: "Advanced Analytics",
    subtitle: "Charts that actually tell you something.",
    features: [
      "Revenue trend area chart with daily/weekly/monthly toggle",
      "Profit vs. expense dual-line chart",
      "Expense breakdown donut chart by category",
      "Category spend stacked bar chart over time",
    ],
  },
  {
    icon: FileDown,
    title: "Export & Reporting",
    subtitle: "Your data, your format.",
    features: [
      "CSV export for orders, expenses, and summary reports",
      "Filtered exports by date range",
      "Report snapshots for period comparisons",
      "Accountant-ready data structure",
    ],
  },
  {
    icon: Shield,
    title: "Security First",
    subtitle: "Your Walmart credentials stay private.",
    features: [
      "All Walmart API calls are server-side only",
      "Client Secret encrypted at rest",
      "Token caching with automatic regeneration on expiry",
      "No credentials ever exposed to the browser",
    ],
  },
];

export default function Features() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicNav />

      {/* Hero */}
      <section className="pt-32 pb-16 text-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-primary/8 rounded-full blur-[100px]" />
        </div>
        <div className="container relative">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-medium mb-6">
            <Zap className="w-3 h-3" />
            Full Feature Set
          </div>
          <h1 className="text-4xl sm:text-5xl font-display font-bold mb-4 max-w-3xl mx-auto">
            Built for operators who care about <span className="gradient-text">real numbers</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Every feature in eCommetryx is designed to give you clarity on what your Walmart store actually earns after all costs.
          </p>
        </div>
      </section>

      {/* Feature Sections */}
      <section className="py-16">
        <div className="container">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {featureSections.map((section) => (
              <div key={section.title} className="bg-card border border-border/60 rounded-2xl p-7 card-hover">
                <div className="w-11 h-11 rounded-xl bg-primary/15 flex items-center justify-center mb-5">
                  <section.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-display font-bold text-lg text-foreground mb-1">{section.title}</h3>
                <p className="text-sm text-primary mb-4">{section.subtitle}</p>
                <ul className="space-y-2.5">
                  {section.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                      <div className="w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      </div>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Coming Soon */}
      <section className="py-16 border-t border-border/40">
        <div className="container">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-display font-bold mb-2">Coming in Future Releases</h2>
            <p className="text-muted-foreground">eCommetryx is built to grow with your business.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {[
              { icon: ShoppingCart, label: "Amazon Integration" },
              { icon: RefreshCw, label: "Auto Bank Sync" },
              { icon: PieChart, label: "Tax Estimation" },
              { icon: Smartphone, label: "Mobile App" },
            ].map((item) => (
              <div key={item.label} className="bg-secondary/40 border border-border/40 rounded-xl p-5 text-center opacity-70">
                <item.icon className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm font-medium text-muted-foreground">{item.label}</p>
                <span className="text-xs text-muted-foreground/60">Coming Soon</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 text-center">
        <div className="container">
          <h2 className="text-3xl font-display font-bold mb-4">Start measuring your real profit today</h2>
          <p className="text-muted-foreground mb-8">Connect your Walmart account in under 5 minutes.</p>
          <Link href="/signup">
            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl shadow-primary/25 px-8 h-12">
              Get Started Free
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
