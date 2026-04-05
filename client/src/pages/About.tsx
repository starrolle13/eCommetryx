import { Link } from "wouter";
import { ArrowRight, Target, Users, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import PublicNav from "@/components/PublicNav";
import PublicFooter from "@/components/PublicFooter";

const useCases = [
  {
    title: "Solo Walmart Seller",
    desc: "You're running your store solo and spending hours in spreadsheets trying to figure out if you're actually profitable. eCommetryx gives you the answer in seconds.",
    outcome: "Saved 8+ hours/month on manual reporting",
  },
  {
    title: "Small eCommerce Team",
    desc: "Your team manages inventory, ads, and fulfillment — but nobody has a clear view of net profit after all costs. eCommetryx centralizes the financial picture.",
    outcome: "Unified reporting across all expense types",
  },
  {
    title: "eCommerce Operator / Agency",
    desc: "You manage multiple Walmart stores or client accounts and need clean, exportable data for reporting. eCommetryx structures your data for scale.",
    outcome: "Enterprise plan supports multi-account workflows",
  },
];

export default function About() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicNav />

      {/* Hero */}
      <section className="pt-32 pb-16 text-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[250px] bg-primary/8 rounded-full blur-[100px]" />
        </div>
        <div className="container relative max-w-3xl">
          <h1 className="text-4xl sm:text-5xl font-display font-bold mb-5">
            Built for sellers who want <span className="gradient-text">real clarity</span>
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            eCommetryx was built out of frustration with the gap between gross sales and actual profit. Most Walmart sellers know their revenue — very few know their net. We're changing that.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16">
        <div className="container max-w-4xl">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Target,
                title: "Our Mission",
                desc: "Give every eCommerce seller the financial clarity that was previously only available to large operations with dedicated finance teams.",
              },
              {
                icon: Lightbulb,
                title: "Our Approach",
                desc: "Connect directly to Walmart's Marketplace API. Import your expenses via CSV. Show you the numbers that matter — net profit, not just gross sales.",
              },
              {
                icon: Users,
                title: "Who We Serve",
                desc: "Solo sellers, small teams, and operators running Walmart stores who need accurate profitability data without the complexity of enterprise finance tools.",
              },
            ].map((item) => (
              <div key={item.title} className="bg-card border border-border/60 rounded-xl p-6">
                <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center mb-4">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-16 border-t border-border/40">
        <div className="container max-w-4xl">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-display font-bold mb-2">Who uses eCommetryx?</h2>
            <p className="text-muted-foreground">Real use cases from real Walmart operators.</p>
          </div>
          <div className="space-y-5">
            {useCases.map((uc) => (
              <div key={uc.title} className="bg-card border border-border/60 rounded-xl p-6 flex flex-col sm:flex-row gap-5">
                <div className="flex-1">
                  <h3 className="font-display font-semibold text-foreground mb-2">{uc.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{uc.desc}</p>
                </div>
                <div className="sm:w-56 bg-primary/10 border border-primary/20 rounded-lg p-4 flex-shrink-0">
                  <p className="text-xs text-primary font-semibold uppercase tracking-wide mb-1">Outcome</p>
                  <p className="text-sm text-foreground">{uc.outcome}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 text-center">
        <div className="container">
          <h2 className="text-3xl font-display font-bold mb-4">See your profit clearly, starting today</h2>
          <p className="text-muted-foreground mb-8">No spreadsheets. No guesswork. Just your real numbers.</p>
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
