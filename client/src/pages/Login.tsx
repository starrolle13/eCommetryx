import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

export default function Login() {
  const [, navigate] = useLocation();
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const loginMutation = trpc.auth.emailLogin.useMutation({
    onSuccess: (data) => {
      setLoading(false);
      if (data.success) {
        toast.success("Signed in successfully");
        setTimeout(() => navigate("/app/dashboard"), 500);
      }
    },
    onError: (error) => {
      setLoading(false);
      toast.error(error.message || "Sign in failed");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error("Please fill in all fields");
      return;
    }
    setLoading(true);
    loginMutation.mutate({ email: form.email, password: form.password });
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-card border-r border-border/60 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-primary/8 rounded-full blur-[80px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[200px] h-[200px] bg-primary/5 rounded-full blur-[60px]" />
        </div>

        <Link href="/" className="flex items-center gap-2.5 relative z-10">
          <img
            src="https://d2xsxph8kpxj0f.cloudfront.net/310519663515738413/bXqhwodBcHUJJtK6UTpi8f/ecomatrix-logo-WHnZEBZbE7PKPRVE8gHfKd.png"
            alt="eCommetryx"
            className="w-9 h-9 rounded-xl object-contain"
          />
          <span className="font-display font-bold text-xl text-foreground">
            eCom<span className="text-primary">metryx</span>
          </span>
        </Link>

        <div className="relative z-10">
          <blockquote className="text-2xl font-display font-semibold text-foreground leading-tight mb-4">
            "Finally, I know exactly what my Walmart store actually earns."
          </blockquote>
          <p className="text-sm text-muted-foreground">— Walmart Seller, Growth Plan</p>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-4">
          {[
            { label: "Avg. time to insight", value: "< 5 min" },
            { label: "Revenue tracked", value: "$2.4M+" },
          ].map((s) => (
            <div key={s.label} className="bg-secondary/40 border border-border/40 rounded-xl p-4">
              <p className="text-xl font-display font-bold text-primary">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Mobile Logo */}
          <Link href="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <img
              src="https://d2xsxph8kpxj0f.cloudfront.net/310519663515738413/bXqhwodBcHUJJtK6UTpi8f/ecomatrix-logo-WHnZEBZbE7PKPRVE8gHfKd.png"
              alt="eCommetryx"
              className="w-8 h-8 rounded-lg object-contain"
            />
            <span className="font-display font-bold text-lg">eCom<span className="text-primary">metryx</span></span>
          </Link>

          <div className="mb-8">
            <h1 className="text-2xl font-display font-bold text-foreground mb-1.5">Welcome back</h1>
            <p className="text-sm text-muted-foreground">Sign in to your eCommetryx account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm text-foreground">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="bg-input border-border/60 h-11"
                disabled={loading}
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-sm text-foreground">Password</Label>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="bg-input border-border/60 h-11 pr-10"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  disabled={loading}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 h-11"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="ml-2 w-4 h-4" />
                </>
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Don't have an account?{" "}
            <Link href="/signup" className="text-primary hover:underline font-medium">
              Sign up free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
