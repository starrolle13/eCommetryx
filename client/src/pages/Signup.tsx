import { Link } from "wouter";
import { ArrowRight, CheckCircle2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";

const benefits = [
  "14-day free trial, no credit card required",
  "Connect your Walmart account in minutes",
  "See your real profit on day one",
  "Cancel anytime",
];

export default function Signup() {
  const handleOAuthSignup = () => {
    window.location.href = getLoginUrl();
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-card border-r border-border/60 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-primary/8 rounded-full blur-[80px]" />
        </div>

        <Link href="/" className="flex items-center gap-2.5 relative z-10">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
            <span className="text-primary-foreground font-bold font-display">E</span>
          </div>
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

        <div className="relative z-10">
          <div className="bg-primary/10 border border-primary/20 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">Quick Setup</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Sign up → Connect Walmart → Import orders → See your profit. Takes under 5 minutes.
            </p>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Mobile Logo */}
          <Link href="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm font-display">E</span>
            </div>
            <span className="font-display font-bold text-lg">eCom<span className="text-primary">metryx</span></span>
          </Link>

          <div className="mb-8">
            <h1 className="text-2xl font-display font-bold text-foreground mb-1.5">Create your account</h1>
            <p className="text-sm text-muted-foreground">Start your 14-day free trial. No credit card needed.</p>
          </div>

          <Button
            onClick={handleOAuthSignup}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 h-12 text-base mb-6"
          >
            Sign Up Free
            <ArrowRight className="ml-2 w-4 h-4" />
          </Button>

          <ul className="space-y-2 mb-8">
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
