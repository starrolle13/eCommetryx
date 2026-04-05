import { useState } from "react";
import { Mail, MessageSquare, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import PublicNav from "@/components/PublicNav";
import PublicFooter from "@/components/PublicFooter";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate submission
    await new Promise((r) => setTimeout(r, 1000));
    toast.success("Message sent! We'll get back to you within 1 business day.");
    setForm({ name: "", email: "", subject: "", message: "" });
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicNav />

      <section className="pt-32 pb-20">
        <div className="container max-w-5xl">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-medium mb-6">
              <Zap className="w-3 h-3" />
              We respond within 1 business day
            </div>
            <h1 className="text-4xl font-display font-bold mb-3">Get in touch</h1>
            <p className="text-muted-foreground text-lg">
              Questions about pricing, the Walmart integration, or enterprise plans? We're here.
            </p>
          </div>

          <div className="grid md:grid-cols-5 gap-8">
            {/* Contact Info */}
            <div className="md:col-span-2 space-y-5">
              <div className="bg-card border border-border/60 rounded-xl p-5">
                <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center mb-3">
                  <Mail className="w-4 h-4 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-1">Email Support</h3>
                <p className="text-sm text-muted-foreground">support@ecommetryx.com</p>
                <p className="text-xs text-muted-foreground mt-1">Response within 1 business day</p>
              </div>
              <div className="bg-card border border-border/60 rounded-xl p-5">
                <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center mb-3">
                  <MessageSquare className="w-4 h-4 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-1">Enterprise Inquiries</h3>
                <p className="text-sm text-muted-foreground">enterprise@ecommetryx.com</p>
                <p className="text-xs text-muted-foreground mt-1">For multi-account and agency plans</p>
              </div>
              <div className="bg-primary/10 border border-primary/20 rounded-xl p-5">
                <h3 className="font-semibold text-foreground mb-2">Before you reach out...</h3>
                <p className="text-sm text-muted-foreground">
                  Check our <a href="/pricing" className="text-primary hover:underline">Pricing FAQ</a> and <a href="/features" className="text-primary hover:underline">Features page</a> — most common questions are answered there.
                </p>
              </div>
            </div>

            {/* Form */}
            <div className="md:col-span-3">
              <form onSubmit={handleSubmit} className="bg-card border border-border/60 rounded-2xl p-7 space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="name" className="text-sm text-foreground">Name</Label>
                    <Input
                      id="name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your name"
                      required
                      className="bg-input border-border/60"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-sm text-foreground">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      required
                      className="bg-input border-border/60"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="subject" className="text-sm text-foreground">Subject</Label>
                  <Input
                    id="subject"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="How can we help?"
                    required
                    className="bg-input border-border/60"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="message" className="text-sm text-foreground">Message</Label>
                  <textarea
                    id="message"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us more..."
                    required
                    rows={5}
                    className="w-full rounded-lg border border-border/60 bg-input px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 h-11"
                >
                  {loading ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
