import { useState } from "react";
import { Settings as SettingsIcon, User, Bell, Shield, RefreshCw, Trash2, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import AppLayout from "@/components/AppLayout";

export default function Settings() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"profile" | "notifications" | "security" | "data">("profile");

  const settingsQuery = trpc.settings.get.useQuery();
  const importJobsQuery = trpc.settings.importJobs.useQuery();
  const seedMutation = trpc.settings.seedDemo.useMutation({
    onSuccess: () => toast.success("Demo data loaded successfully."),
    onError: (e) => toast.error(e.message),
  });

  const tabs = [
    { id: "profile" as const, label: "Profile", icon: User },
    { id: "notifications" as const, label: "Notifications", icon: Bell },
    { id: "security" as const, label: "Security", icon: Shield },
    { id: "data" as const, label: "Data & Imports", icon: RefreshCw },
  ];

  return (
    <AppLayout title="Settings">
      <div className="max-w-4xl">
        <div className="flex flex-col sm:flex-row gap-6">
          {/* Sidebar Tabs */}
          <div className="sm:w-48 flex-shrink-0">
            <nav className="space-y-0.5">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-all text-left ${
                    activeTab === tab.id
                      ? "bg-primary/15 text-primary font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  <tab.icon className="w-4 h-4 flex-shrink-0" />
                  {tab.label}
                  {activeTab === tab.id && <ChevronRight className="ml-auto w-3.5 h-3.5 text-primary/60" />}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="flex-1 min-w-0">
            {/* Profile */}
            {activeTab === "profile" && (
              <div className="bg-card border border-border/60 rounded-2xl p-6 space-y-5">
                <h3 className="font-display font-semibold text-foreground">Profile Information</h3>
                <div className="flex items-center gap-4 pb-4 border-b border-border/60">
                  <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center">
                    <span className="text-xl font-bold text-primary">
                      {user?.name?.charAt(0)?.toUpperCase() ?? "U"}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{user?.name ?? "—"}</p>
                    <p className="text-sm text-muted-foreground">{user?.email ?? "—"}</p>
                    <span className="text-xs bg-primary/15 text-primary px-2 py-0.5 rounded-full mt-1 inline-block capitalize">
                      {user?.role ?? "user"}
                    </span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-foreground">Display Name</Label>
                    <Input
                      defaultValue={user?.name ?? ""}
                      className="bg-input border-border/60 h-9 text-sm"
                      readOnly
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-foreground">Email</Label>
                    <Input
                      defaultValue={user?.email ?? ""}
                      className="bg-input border-border/60 h-9 text-sm"
                      readOnly
                    />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Profile information is managed through your Manus account.
                </p>
              </div>
            )}

            {/* Notifications */}
            {activeTab === "notifications" && (
              <div className="bg-card border border-border/60 rounded-2xl p-6 space-y-5">
                <h3 className="font-display font-semibold text-foreground">Notification Preferences</h3>
                {[
                  { label: "Weekly profit summary email", desc: "Receive a weekly P&L summary every Monday." },
                  { label: "Sync completion alerts", desc: "Get notified when a Walmart order sync completes." },
                  { label: "Expense import notifications", desc: "Alert when a CSV import finishes processing." },
                ].map((item) => (
                  <div key={item.label} className="flex items-start justify-between gap-4 py-3 border-b border-border/40 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                    </div>
                    <button
                      className="w-10 h-5 rounded-full bg-secondary border border-border/60 flex-shrink-0 mt-0.5 relative"
                      onClick={() => toast.info("Notification settings coming soon.")}
                    >
                      <div className="absolute left-0.5 top-0.5 w-4 h-4 rounded-full bg-muted-foreground/40 transition-transform" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Security */}
            {activeTab === "security" && (
              <div className="bg-card border border-border/60 rounded-2xl p-6 space-y-5">
                <h3 className="font-display font-semibold text-foreground">Security</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between py-3 border-b border-border/40">
                    <div>
                      <p className="text-sm font-medium text-foreground">Authentication Method</p>
                      <p className="text-xs text-muted-foreground">Manus OAuth 2.0</p>
                    </div>
                    <span className="text-xs bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded-full">Active</span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-border/40">
                    <div>
                      <p className="text-sm font-medium text-foreground">Walmart Credentials</p>
                      <p className="text-xs text-muted-foreground">
                        {settingsQuery.data?.walmartConnected ? "Connected and encrypted" : "Not connected"}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      settingsQuery.data?.walmartConnected
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-secondary text-muted-foreground"
                    }`}>
                      {settingsQuery.data?.walmartConnected ? "Encrypted" : "Not set"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">Session</p>
                      <p className="text-xs text-muted-foreground">Secure HTTP-only cookie, 1-year expiry</p>
                    </div>
                    <span className="text-xs bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded-full">Secure</span>
                  </div>
                </div>
              </div>
            )}

            {/* Data & Imports */}
            {activeTab === "data" && (
              <div className="space-y-5">
                <div className="bg-card border border-border/60 rounded-2xl p-6">
                  <h3 className="font-display font-semibold text-foreground mb-4">Demo Data</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Load 90 days of synthetic orders and expenses to explore the dashboard without a Walmart connection.
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-border/60"
                    onClick={() => seedMutation.mutate()}
                    disabled={seedMutation.isPending}
                  >
                    {seedMutation.isPending ? <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <RefreshCw className="w-3.5 h-3.5 mr-1.5" />}
                    Load Demo Data
                  </Button>
                </div>

                {/* Import Jobs */}
                <div className="bg-card border border-border/60 rounded-2xl p-6">
                  <h3 className="font-display font-semibold text-foreground mb-4">Import History</h3>
                  {importJobsQuery.data?.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No imports yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {(importJobsQuery.data ?? []).map((job: any) => (
                        <div key={job.id} className="flex items-center justify-between py-2.5 border-b border-border/40 last:border-0">
                          <div>
                            <p className="text-sm text-foreground capitalize">{job.type?.replace(/_/g, " ")}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(job.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                              {job.fileName ? ` · ${job.fileName}` : ""}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              job.status === "completed"
                                ? "bg-emerald-500/15 text-emerald-400"
                                : job.status === "failed"
                                ? "bg-red-500/15 text-red-400"
                                : "bg-yellow-500/15 text-yellow-400"
                            }`}>
                              {job.status}
                            </span>
                            {job.processedRows && (
                              <p className="text-xs text-muted-foreground mt-0.5">{job.processedRows} rows</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
