import { useState } from "react";
import { Store, CheckCircle2, AlertCircle, RefreshCw, Shield, Key, Loader2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import AppLayout from "@/components/AppLayout";

export default function WalmartPage() {
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [syncDays, setSyncDays] = useState(30);

  const connQuery = trpc.walmart.getConnection.useQuery();
  const utils = trpc.useUtils();

  const connectMutation = trpc.walmart.connect.useMutation({
    onSuccess: () => {
      toast.success("Walmart credentials saved securely.");
      setClientId("");
      setClientSecret("");
      utils.walmart.getConnection.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const testMutation = trpc.walmart.testConnection.useMutation({
    onSuccess: (data) => toast.success(data.message),
    onError: (err) => toast.error(`Test failed: ${err.message}`),
  });

  const syncMutation = trpc.walmart.syncOrders.useMutation({
    onSuccess: (data) => {
      toast.success(`Synced ${data.imported} orders from Walmart.`);
      utils.walmart.getConnection.invalidate();
    },
    onError: (err) => toast.error(`Sync failed: ${err.message}`),
  });

  const conn = connQuery.data;
  const isConnected = !!conn;

  return (
    <AppLayout title="Walmart Connection">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Status Card */}
        <div className={`rounded-2xl border p-6 ${
          isConnected
            ? "bg-emerald-500/5 border-emerald-500/20"
            : "bg-card border-border/60"
        }`}>
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
              isConnected ? "bg-emerald-500/15" : "bg-secondary"
            }`}>
              <Store className={`w-6 h-6 ${isConnected ? "text-emerald-400" : "text-muted-foreground"}`} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="font-display font-semibold text-foreground">Walmart Marketplace</h2>
                {isConnected ? (
                  <span className="flex items-center gap-1 text-xs font-medium text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3" />
                    Connected
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
                    <AlertCircle className="w-3 h-3" />
                    Not Connected
                  </span>
                )}
              </div>
              {isConnected ? (
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>Client ID: <span className="text-foreground font-mono text-xs">{conn.clientId.slice(0, 8)}••••••••</span></p>
                  {conn.lastSyncAt && (
                    <p>Last sync: <span className="text-foreground">{new Date(conn.lastSyncAt).toLocaleString()}</span></p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Connect your Walmart Seller account to start importing orders.
                </p>
              )}
            </div>
          </div>

          {isConnected && (
            <div className="flex gap-2 mt-4 pt-4 border-t border-emerald-500/10">
              <Button
                size="sm"
                variant="outline"
                className="border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10"
                onClick={() => testMutation.mutate()}
                disabled={testMutation.isPending}
              >
                {testMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />}
                Test Connection
              </Button>
              <Button
                size="sm"
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={() => syncMutation.mutate({ daysBack: syncDays })}
                disabled={syncMutation.isPending}
              >
                {syncMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <RefreshCw className="w-3.5 h-3.5 mr-1.5" />}
                Sync Orders ({syncDays}d)
              </Button>
              <select
                value={syncDays}
                onChange={(e) => setSyncDays(Number(e.target.value))}
                className="text-xs bg-secondary border border-border/60 rounded-lg px-2 text-foreground"
              >
                <option value={7}>7 days</option>
                <option value={30}>30 days</option>
                <option value={90}>90 days</option>
                <option value={180}>180 days</option>
              </select>
            </div>
          )}
        </div>

        {/* Connect Form */}
        <div className="bg-card border border-border/60 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <Key className="w-4 h-4 text-primary" />
            <h3 className="font-display font-semibold text-foreground">
              {isConnected ? "Update Credentials" : "Connect Your Account"}
            </h3>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!clientId.trim() || !clientSecret.trim()) {
                toast.error("Both Client ID and Client Secret are required.");
                return;
              }
              connectMutation.mutate({ clientId: clientId.trim(), clientSecret: clientSecret.trim() });
            }}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="clientId" className="text-sm text-foreground">
                Walmart Client ID
              </Label>
              <Input
                id="clientId"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                placeholder="Your Walmart Marketplace Client ID"
                className="bg-input border-border/60 font-mono text-sm"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="clientSecret" className="text-sm text-foreground">
                Walmart Client Secret
              </Label>
              <div className="relative">
                <Input
                  id="clientSecret"
                  type={showSecret ? "text" : "password"}
                  value={clientSecret}
                  onChange={(e) => setClientSecret(e.target.value)}
                  placeholder="Your Walmart Marketplace Client Secret"
                  className="bg-input border-border/60 font-mono text-sm pr-20"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowSecret(!showSecret)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showSecret ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 h-11"
              disabled={connectMutation.isPending}
            >
              {connectMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Shield className="w-4 h-4 mr-2" />
              )}
              {isConnected ? "Update Credentials" : "Save & Connect"}
            </Button>
          </form>
        </div>

        {/* Security Info */}
        <div className="bg-card border border-border/60 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-4 h-4 text-primary" />
            <h3 className="font-display font-semibold text-foreground">Security & Privacy</h3>
          </div>
          <div className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
              <p>Your Client Secret is encrypted before being stored in the database. It is never exposed to the browser.</p>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
              <p>All Walmart API calls are made server-side only. Tokens are cached and regenerated automatically on expiration.</p>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
              <p>eCommetryx uses read-only order data. We never modify your Walmart listings or account settings.</p>
            </div>
          </div>
        </div>

        {/* How to Get Credentials */}
        <div className="bg-card border border-border/60 rounded-2xl p-6">
          <h3 className="font-display font-semibold text-foreground mb-4">How to get your Walmart API credentials</h3>
          <ol className="space-y-3 text-sm text-muted-foreground">
            {[
              "Log in to your Walmart Seller Center account at seller.walmart.com",
              "Navigate to Settings → API Access (or Developer Settings)",
              "Create a new API key pair — you'll receive a Client ID and Client Secret",
              "Copy both values and paste them into the form above",
              "Click 'Save & Connect' — eCommetryx will verify and cache your token",
            ].map((step, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <a
            href="https://developer.walmart.com/doc/us/mp/auth/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline mt-4"
          >
            Walmart Developer Docs
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </AppLayout>
  );
}
