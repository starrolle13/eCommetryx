import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Eye, EyeOff, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

const benefits = [
  "14-day free trial, no credit card required",
  "Connect your Walmart account in minutes",
  "See your real profit on day one",
  "Cancel anytime",
];

export default function Signup() {
  const [, navigate] = useLocation();
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", confirmPassword: "" });
  const [loading, setLoading] = useState(false);

  const signupMutation = trpc.auth.emailSignup.useMutation({
    onSuccess: (data) => {
      setLoading(false);
      if (data.success) {
        toast.success("Account created successfully");
        setTimeout(() => navigate("/app/dashboard"), 500);
      }
    },
    onError: (error) => {
      setLoading(false);
      toast.error(error.message || "Sign up failed");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password || !form.confirmPassword) {
      toast.error("Please fill in all fields");
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    signupMutation.mutate({ email: form.email, password: form.password });
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-card border-r border-border/60 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-primary/8 rounded-full blur-[80px]" />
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
          <h2 className="text-3xl font-display font-bold text-foreground mb-6 leading-tight">
            Your Walmart profit dashboard, ready in minutes.
          </h2>
          <ul className="space-y-3">
            {benefits.map((b) => (
              <li key={b} className="flex items-center gap-3 text-sm text-muted-foreground">
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                {b}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right Panel */}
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
            <h1 className="text-2xl font-display font-bold text-foreground mb-1.5">Create your account</h1>
            <p className="text-sm text-muted-foreground">Start your 14-day free trial. No credit card needed.</p>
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
              <Label htmlFor="password" className="text-sm text-foreground">Password</Label>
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
            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword" className="text-sm text-foreground">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type={showPass ? "text" : "password"}
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="••••••••"
                className="bg-input border-border/60 h-11"
                disabled={loading}
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 h-11 mt-6"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Get Started Free
                  <ArrowRight className="ml-2 w-4 h-4" />
                </>
              )}
            </Button>
          </form>

          <ul className="space-y-2 mt-6 mb-8">
            {benefits.map((b) => (
              <li key={b} className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                {b}
              </li>
            ))}
          </ul>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:underline font-medium">
              Sign in
            </Link>
          </p>

          <p className="text-center text-xs text-muted-foreground mt-4">
            By signing up, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
