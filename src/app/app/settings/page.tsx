"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Download,
  User,
  Shield,
  Bell,
  Database,
  LogOut,
  Trash2,
  Sparkles,
  BadgeCheck,
  Mail,
  Globe,
  Laptop,
  CalendarDays,
  HardDrive,
  Info,
  ChevronRight,
  FileJson,
} from "lucide-react";
import { cn } from "@/lib/utils";

type SectionKey = "account" | "appearance" | "prefs" | "security" | "data" | "danger";

const page = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const shell = {
  hidden: { opacity: 0, y: 10, filter: "blur(8px)" as any },
  show: { opacity: 1, y: 0, filter: "blur(0px)" as any, transition: { duration: 0.45, ease: "easeOut" } },
};

const panel = {
  hidden: { opacity: 0, x: 12, filter: "blur(8px)" as any },
  show: { opacity: 1, x: 0, filter: "blur(0px)" as any, transition: { duration: 0.35, ease: "easeOut" } },
  exit: { opacity: 0, x: -10, filter: "blur(8px)" as any, transition: { duration: 0.22, ease: "easeIn" } },
};

function initials(name?: string) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "U";
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] : "";
  return (first + last).toUpperCase();
}

function StatPill({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border bg-background/50 px-3 py-2 text-xs">
      <span className="text-muted-foreground">{icon}</span>
      <span className="text-muted-foreground">{label}</span>
      <span className="ml-auto font-semibold text-foreground/90">{value}</span>
    </div>
  );
}

function ToggleRow({
  title,
  desc,
  value,
  onChange,
}: {
  title: string;
  desc: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border bg-muted/30 p-4">
      <div className="space-y-1">
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-muted-foreground">{desc}</p>
      </div>

      <button
        type="button"
        onClick={() => onChange(!value)}
        className={cn(
          "relative h-7 w-12 rounded-full border transition-colors duration-200",
          value ? "bg-primary/90 border-primary/40" : "bg-background border-border"
        )}
        aria-pressed={value}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className={cn(
            "absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow-sm",
            value ? "left-[26px]" : "left-1"
          )}
        />
      </button>
    </div>
  );
}

function NavItem({
  active,
  icon,
  title,
  desc,
  onClick,
  danger,
}: {
  active: boolean;
  icon: React.ReactNode;
  title: string;
  desc: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group w-full text-left rounded-2xl border px-4 py-3 transition-all",
        "bg-background/60 backdrop-blur-xl",
        active ? "border-primary/30 shadow-sm" : "border-border/50 hover:border-border",
        danger && !active && "border-destructive/25 hover:border-destructive/40"
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl border",
            active ? "bg-primary/10 border-primary/20" : "bg-muted/30 border-border/60",
            danger && !active && "bg-destructive/10 border-destructive/25"
          )}
        >
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className={cn("font-semibold truncate", danger ? "text-destructive" : "")}>{title}</p>
            <ChevronRight className={cn("h-4 w-4 text-muted-foreground transition-transform", active ? "translate-x-0" : "group-hover:translate-x-0.5")} />
          </div>
          <p className="text-xs text-muted-foreground line-clamp-2">{desc}</p>
        </div>
      </div>
    </button>
  );
}

export default function SettingsPage() {
  const [section, setSection] = useState<SectionKey>("account");

  // dummy preferences
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [compactMode, setCompactMode] = useState(false);

  // lightweight feedback “toast”
  const [notice, setNotice] = useState<string | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await fetch("/api/auth/me");
      if (!res.ok) throw new Error("Unauthorized");
      return res.json();
    },
  });

  const user = data?.user ?? null;

  // dummy meta (replace later)
  const meta = useMemo(() => {
    return {
      plan: "Free",
      region: "India",
      role: "User",
      joined: "Jan 2026",
      timezone: "Asia/Kolkata",
      device: "Web (Chrome)",
      version: "v1.0.0",
      storageUsed: "2.1 MB",
      items: "42 decisions",
    };
  }, []);

  const handleExportCSV = () => {
    window.open("/api/export/csv", "_blank");
    setNotice("CSV export started.");
    setTimeout(() => setNotice(null), 2200);
  };

  const handleExportJSON = () => {
    // dummy endpoint; change later to /api/export/json
    window.open("/api/export/csv", "_blank");
    setNotice("JSON export started. (Dummy)");
    setTimeout(() => setNotice(null), 2200);
  };

  if (isLoading) {
    return (
      <div className="space-y-4 max-w-4xl">
        <div className="h-10 w-56 bg-muted rounded-xl animate-pulse" />
        <div className="grid md:grid-cols-[320px_1fr] gap-4">
          <Card><CardContent className="py-10"><div className="h-64 bg-muted rounded-xl animate-pulse" /></CardContent></Card>
          <Card><CardContent className="py-10"><div className="h-64 bg-muted rounded-xl animate-pulse" /></CardContent></Card>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Settings</CardTitle>
            <CardDescription>Couldn’t load account details.</CardDescription>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Button variant="outline" onClick={() => window.location.reload()}>
              Retry
            </Button>
            <Button asChild>
              <a href="/app/decisions">Go back</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <motion.div variants={page} initial="hidden" animate="show" className="relative space-y-6 max-w-4xl">
      {/* background glow */}
      <div className="pointer-events-none absolute -inset-6 -z-10">
        <div className="absolute -top-10 left-6 h-44 w-44 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute top-24 right-2 h-56 w-56 rounded-full bg-fuchsia-500/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-cyan-500/10 blur-3xl" />
      </div>

      {/* header */}
      <motion.div variants={shell} className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
            <span className="inline-flex items-center gap-1 rounded-full border bg-background/60 px-2.5 py-1 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5" />
              Dashboard
            </span>
          </div>
          <p className="text-muted-foreground">Manage account, preferences, and data exports.</p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" className="hidden sm:inline-flex">
            <LogOut className="h-4 w-4 mr-2" />
            Log out
          </Button>
        </div>
      </motion.div>

      {/* toast-like notice */}
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50"
          >
            <div className="rounded-2xl border bg-background/80 backdrop-blur-xl px-4 py-2 text-sm shadow-lg">
              {notice}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid md:grid-cols-[320px_1fr] gap-4">
        {/* left nav */}
        <motion.div variants={shell} className="space-y-3">
          {/* mini profile */}
          <Card className="border-border/50 bg-background/60 backdrop-blur-xl shadow-sm overflow-hidden">
            <CardContent className="pt-6 space-y-3">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-2xl bg-primary/10 border border-primary/15 flex items-center justify-center font-bold">
                  {initials(user?.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold leading-tight truncate">{user?.name || "—"}</p>
                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    {user?.email ?? "—"}
                  </p>
                </div>
              </div>

              <div className="grid gap-2">
                <StatPill label="Plan" value={meta.plan} icon={<BadgeCheck className="h-4 w-4 text-emerald-600" />} />
                <StatPill label="Joined" value={meta.joined} icon={<CalendarDays className="h-4 w-4" />} />
                <StatPill label="Storage" value={meta.storageUsed} icon={<HardDrive className="h-4 w-4" />} />
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-2">
            <NavItem
              active={section === "account"}
              onClick={() => setSection("account")}
              icon={<User className="h-4 w-4 text-muted-foreground" />}
              title="Account"
              desc="Profile, plan, region, and metadata."
            />
            <NavItem
              active={section === "appearance"}
              onClick={() => setSection("appearance")}
              icon={<Sparkles className="h-4 w-4 text-muted-foreground" />}
              title="Appearance"
              desc="Theme, UI density, and display settings."
            />
            <NavItem
              active={section === "prefs"}
              onClick={() => setSection("prefs")}
              icon={<Bell className="h-4 w-4 text-muted-foreground" />}
              title="Preferences"
              desc="Notifications and experience settings."
            />
            <NavItem
              active={section === "security"}
              onClick={() => setSection("security")}
              icon={<Shield className="h-4 w-4 text-muted-foreground" />}
              title="Security"
              desc="Password, 2FA, sessions (dummy)."
            />
            <NavItem
              active={section === "data"}
              onClick={() => setSection("data")}
              icon={<Database className="h-4 w-4 text-muted-foreground" />}
              title="Data"
              desc="Exports, backup, and retention."
            />
            <NavItem
              active={section === "danger"}
              onClick={() => setSection("danger")}
              icon={<Trash2 className="h-4 w-4 text-destructive" />}
              title="Danger zone"
              desc="Delete account or clear data."
              danger
            />
          </div>
        </motion.div>

        {/* right panel */}
        <motion.div variants={shell}>
          <AnimatePresence mode="wait">
            {section === "account" && (
              <motion.div key="account" variants={panel} initial="hidden" animate="show" exit="exit">
                <Card className="border-border/50 bg-background/60 backdrop-blur-xl shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5 text-muted-foreground" />
                      Account
                    </CardTitle>
                    <CardDescription>Profile details + app metadata (dummy)</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <StatPill label="Role" value={meta.role} icon={<BadgeCheck className="h-4 w-4" />} />
                      <StatPill label="Region" value={meta.region} icon={<Globe className="h-4 w-4" />} />
                      <StatPill label="Timezone" value={meta.timezone} icon={<Info className="h-4 w-4" />} />
                      <StatPill label="Device" value={meta.device} icon={<Laptop className="h-4 w-4" />} />
                      <StatPill label="App version" value={meta.version} icon={<Info className="h-4 w-4" />} />
                      <StatPill label="Data" value={meta.items} icon={<Database className="h-4 w-4" />} />
                    </div>
                    <div className="rounded-2xl border bg-muted/30 p-4">
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium text-foreground/90">Tip:</span> Add profile edit later (name, avatar, timezone).
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {section === "appearance" && (
              <motion.div key="appearance" variants={panel} initial="hidden" animate="show" exit="exit">
                <Card className="border-border/50 bg-background/60 backdrop-blur-xl shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-muted-foreground" />
                      Appearance
                    </CardTitle>
                    <CardDescription>Theme + UI density (dummy)</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/30 p-4">
                      <div>
                        <p className="font-semibold">Dark mode</p>
                        <p className="text-sm text-muted-foreground">
                          Switch between light and dark theme.
                        </p>
                      </div>
                      <ThemeToggle />
                    </div>

                    <ToggleRow
                      title="Compact mode"
                      desc="Tighter spacing in lists for power users."
                      value={compactMode}
                      onChange={setCompactMode}
                    />
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {section === "prefs" && (
              <motion.div key="prefs" variants={panel} initial="hidden" animate="show" exit="exit">
                <Card className="border-border/50 bg-background/60 backdrop-blur-xl shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Bell className="h-5 w-5 text-muted-foreground" />
                      Preferences
                    </CardTitle>
                    <CardDescription>Notifications & experience (dummy)</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <ToggleRow
                      title="Email notifications"
                      desc="Get notified when a decision becomes review due."
                      value={emailNotifs}
                      onChange={setEmailNotifs}
                    />
                    <ToggleRow
                      title="Weekly digest"
                      desc="Receive a weekly summary of decisions and outcomes."
                      value={weeklyDigest}
                      onChange={setWeeklyDigest}
                    />
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {section === "security" && (
              <motion.div key="security" variants={panel} initial="hidden" animate="show" exit="exit">
                <Card className="border-border/50 bg-background/60 backdrop-blur-xl shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5 text-muted-foreground" />
                      Security
                    </CardTitle>
                    <CardDescription>Security actions (dummy)</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col sm:flex-row gap-2">
                    <Button variant="outline">Change password</Button>
                    <Button variant="outline">Enable 2FA</Button>
                    <Button variant="outline">Manage sessions</Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {section === "data" && (
              <motion.div key="data" variants={panel} initial="hidden" animate="show" exit="exit">
                <Card className="border-border/50 bg-background/60 backdrop-blur-xl shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Database className="h-5 w-5 text-muted-foreground" />
                      Data exports
                    </CardTitle>
                    <CardDescription>Download your decisions and backups</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button variant="outline" onClick={handleExportCSV}>
                        <Download className="h-4 w-4 mr-2" />
                        Export CSV
                      </Button>
                      <Button variant="outline" onClick={handleExportJSON}>
                        <FileJson className="h-4 w-4 mr-2" />
                        Export JSON (dummy)
                      </Button>
                      <Button variant="outline" onClick={() => setNotice("Backup created. (Dummy)")}>
                        Create backup (dummy)
                      </Button>
                    </div>

                    <div className="rounded-2xl border bg-muted/30 p-4">
                      <p className="text-sm text-muted-foreground">
                        Exports open in a new tab. You can later add a real `/api/export/json`.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {section === "danger" && (
              <motion.div key="danger" variants={panel} initial="hidden" animate="show" exit="exit">
                <Card className="border-destructive/25 bg-destructive/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Trash2 className="h-5 w-5 text-destructive" />
                      Danger zone
                    </CardTitle>
                    <CardDescription>These actions are destructive (dummy)</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col sm:flex-row gap-2">
                    <Button variant="destructive" onClick={() => setNotice("Delete account clicked. (Dummy)")}>
                      Delete account
                    </Button>
                    <Button variant="outline" onClick={() => setNotice("Clear decisions clicked. (Dummy)")}>
                      Clear all decisions
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.div>
  );
}
