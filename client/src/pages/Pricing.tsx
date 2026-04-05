import { Link } from "wouter";
import { CheckCircle2, ArrowRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import PublicNav from "@/components/PublicNav";
import PublicFooter from "@/components/PublicFooter";

const plans = [
  {
    name: "Starter",
    price: "$10",
    period: "/month",
    desc: "Perfect for new sellers getting started.",
    transactions: "Up to 250 transactions/mo",
    cta: "Start Free Trial",
    href: "/signup",
    featured: false,
    features: [
      "250 transactions per month",
      "Walmart order import",
      "Expense CSV import",
      "5 expense categories",
      "Basic revenue charts",
      "CSV export",
      "Email support",
    ],
  },
  {
    name: "Growth",
    price: "$20",
    period: "/month",
    desc: "For growing stores that need more insight.",
    transactions: "Up to 1,000 transactions/mo",
    cta: "Start Free Trial",
    href: "/signup",
    featured: true,
    features: [
      "1,000 transactions per month",
      "Everything in Starter",
      "Advanced analytics charts",
      "Unlimited expense categories",
      "Period-over-period comparisons",
      "Date range filters",
      "Priority email support",
    ],
  },
  {
    name: "Scale",
    price: "$50",
    period: "/month",
    desc: "For high-volume sellers who need full visibility.",
    transactions: "Up to 5,000+ transactions/mo",
    cta: "Start Free Trial",
    href: "/signup",
    featured: false,
    features: [
      "5,000+ transactions per month",
      "Everything in Growth",
      "Report snapshots & history",
      "Bulk CSV exports",
      "Multi-period reporting",
      "API access (coming soon)",
      "Dedicated support",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    desc: "For agencies and multi-store operators.",
    transactions: "Unlimited transactions",
    cta: "Contact Us",
    href: "/contact",
    featured: false,
    features: [
      "Unlimited transactions",
      "Everything in Scale",
      "Multi-account support",
      "Custom integrations",
      "SLA guarantee",
      "Onboarding & training",
      "Dedicated account manager",
    ],
  },
];

const faq = [
  {
    q: "What counts as a transaction?",
    a: "Each Walmart order imported into eCommetryx counts as one transaction. Expenses do not count toward your transaction limit.",
  },
  {
    q: "Can I change plans later?",
    a: "Yes. You can upgrade or downgrade your plan at any time. Changes take effect at the start of your next billing cycle.",
  },
  {
    q: "Is there a free trial?",
    a: "Yes — all paid plans include a 14-day free trial. No credit card required to start.",
  },
  {
    q: "How does Walmart integration work?",
    a: "You provide your Walmart Marketplace Client ID and Client Secret. eCommetryx handles token generation, caching, and renewal server-side. Your credentials are encrypted at rest.",
  },
];

export default function Pricing() {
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
            Simple, Transparent Pricing
          </div>
          <h1 className="text-4xl sm:text-5xl font-display font-bold mb-4">
            Plans that grow with your store
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Start free. Upgrade when you need more. No hidden fees, no surprises.
          </p>
        </div>
      </section>

      {/* Plans */}
      <section className="py-8 pb-20">
        <div className="container">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-2xl border p-6 flex flex-col ${
                  plan.featured
                    ? "border-primary bg-card shadow-2xl shadow-primary/15 ring-1 ring-primary/30"
                    : "border-border/60 bg-card card-hover"
                }`}
              >
                {plan.featured && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full shadow-lg shadow-primary/30">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="mb-5">
                  <h3 className="font-display font-bold text-lg text-foreground mb-1">{plan.name}</h3>
                  <p className="text-xs text-muted-foreground mb-3">{plan.desc}</p>
                  <div className="flex items-end gap-1 mb-1">
                    <span className="text-3xl font-display font-bold text-foreground">{plan.price}</span>
                    {plan.period && <span className="text-muted-foreground text-sm mb-1">{plan.period}</span>}
                  </div>
                  <p className="text-xs text-primary font-medium">{plan.transactions}</p>
                </div>

                <ul className="space-y-2.5 mb-6 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>

                <Link href={plan.href}>
                  <Button
                    className={`w-full ${
                      plan.featured
                        ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    }`}
                  >
                    {plan.cta}
                    <ArrowRight className="ml-1.5 w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Comparison */}
      <section className="py-16 border-t border-border/40">
        <div className="container max-w-4xl">
          <h2 className="text-2xl font-display font-bold text-center mb-10">Compare Plans</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/60">
                  <th className="text-left py-3 pr-4 text-muted-foreground font-medium">Feature</th>
                  {plans.map((p) => (
                    <th key={p.name} className={`py-3 px-3 text-center font-semibold ${p.featured ? "text-primary" : "text-foreground"}`}>
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {[
                  ["Walmart Order Import", true, true, true, true],
                  ["Expense CSV Import", true, true, true, true],
                  ["Basic Charts", true, true, true, true],
                  ["Advanced Analytics", false, true, true, true],
                  ["Unlimited Categories", false, true, true, true],
                  ["Report Snapshots", false, false, true, true],
                  ["Multi-Account", false, false, false, true],
                  ["API Access", false, false, "Soon", true],
                ].map(([feature, ...vals]) => (
                  <tr key={String(feature)} className="hover:bg-secondary/20 transition-colors">
                    <td className="py-3 pr-4 text-muted-foreground">{feature}</td>
                    {vals.map((v, i) => (
                      <td key={i} className="py-3 px-3 text-center">
                        {v === true ? (
                          <CheckCircle2 className="w-4 h-4 text-primary mx-auto" />
                        ) : v === false ? (
                          <span className="text-muted-foreground/40">—</span>
                        ) : (
                          <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">{v}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 border-t border-border/40">
        <div className="container max-w-2xl">
          <h2 className="text-2xl font-display font-bold text-center mb-10">Frequently Asked Questions</h2>
          <div className="space-y-5">
            {faq.map((item) => (
              <div key={item.q} className="bg-card border border-border/60 rounded-xl p-5">
                <h3 className="font-semibold text-foreground mb-2">{item.q}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
