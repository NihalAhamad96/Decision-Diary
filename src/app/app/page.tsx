"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  TrendingUp,
  ClipboardList,
  AlertCircle,
  Sparkles,
  ArrowUpRight,
  Target,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  ZAxis,
} from "recharts";

const COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--primary) / 0.8)",
  "hsl(var(--primary) / 0.6)",
  "hsl(var(--muted-foreground))",
];

function useInsights() {
  return useQuery({
    queryKey: ["insights"],
    queryFn: async () => {
      const res = await fetch("/api/insights");
      if (!res.ok) throw new Error("Failed to load insights");
      return res.json();
    },
  });
}

function CountUp({ value, duration = 1 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const startTime = performance.now();
    const step = (now: number) => {
      const t = Math.min((now - startTime) / (duration * 1000), 1);
      setDisplay(Math.round(value * t));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [value, duration]);
  return <span>{display}</span>;
}

const page = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.04 } },
};

const item = {
  hidden: { opacity: 0, y: 12, filter: "blur(8px)" as any },
  show: { opacity: 1, y: 0, filter: "blur(0px)" as any, transition: { duration: 0.45, ease: "easeOut" } },
};

function MetricCard({
  title,
  value,
  icon,
  hint,
  progress,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  hint: string;
  progress?: number; // 0..1
}) {
  return (
    <motion.div variants={item} whileHover={{ y: -3 }} whileTap={{ scale: 0.995 }}>
      <Card
        className={cn(
          "relative overflow-hidden border-border/50 bg-background/60 backdrop-blur-xl shadow-sm",
          "transition-all duration-300 hover:shadow-[0_18px_60px_-30px_rgba(0,0,0,0.55)]"
        )}
      >
        {/* glow */}
        <div className="pointer-events-none absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-300">
          <div className="absolute -top-10 left-6 h-24 w-24 rounded-full bg-indigo-500/15 blur-2xl" />
          <div className="absolute top-10 right-10 h-24 w-24 rounded-full bg-fuchsia-500/10 blur-2xl" />
        </div>

        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
          <span className="text-muted-foreground">{icon}</span>
        </CardHeader>

        <CardContent className="space-y-2">
          <div className="text-2xl font-bold">
            <CountUp value={value} />
          </div>
          <p className="text-xs text-muted-foreground">{hint}</p>

          {typeof progress === "number" && (
            <div className="h-2 w-full rounded-full bg-muted/60 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(0, Math.min(1, progress)) * 100}%` }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="h-full rounded-full bg-primary/80"
              />
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function DashboardPage() {
  const { data, isLoading, error } = useInsights();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 w-24 bg-muted rounded" />
              </CardHeader>
              <CardContent>
                <div className="h-8 w-16 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-muted-foreground">Failed to load dashboard. Try again later.</p>
        </CardContent>
      </Card>
    );
  }

  const total = data.totalDecisions ?? 0;
  const reviewed = data.reviewedCount ?? 0;
  const reviewDue = data.reviewDueCount ?? 0;

  const byCategory = (data.avgOutcomeByCategory ?? []).map(
    (r: { category: string; avgScore: number }) => ({ name: r.category, value: r.avgScore })
  );

  const byMood = (data.successRateByMood ?? []).map(
    (r: { mood: string; successRate: number }) => ({ name: r.mood, value: r.successRate })
  );

  const scatter = (data.confidenceVsOutcome ?? []).map(
    (c: { confidence: number; outcomeScore: number }) => ({ x: c.confidence, y: c.outcomeScore })
  );

  const reviewedPct = total > 0 ? reviewed / total : 0;
  const duePct = total > 0 ? reviewDue / total : 0;

  const patterns = (data.patterns ?? []) as { title: string; description: string }[];

  return (
    <motion.div variants={page} initial="hidden" animate="show" className="relative space-y-8">
      {/* background glow */}
      <div className="pointer-events-none absolute -inset-6 -z-10">
        <div className="absolute -top-10 left-6 h-48 w-48 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute top-20 right-2 h-56 w-56 rounded-full bg-fuchsia-500/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-cyan-500/10 blur-3xl" />
      </div>

      {/* hero */}
      <motion.div variants={item} className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            <span className="inline-flex items-center gap-1 rounded-full border bg-background/60 px-2.5 py-1 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5" />
              Insights
            </span>
          </div>
          <p className="text-muted-foreground">
            Track outcomes, spot patterns, and improve your decisions.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <Button asChild variant="outline">
            <Link href="/app/decisions/new">
              <Target className="h-4 w-4 mr-2" />
              New decision
            </Link>
          </Button>
          <Button asChild>
            <Link href="/app/decisions">
              View decisions <ArrowUpRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </motion.div>

      {/* metrics */}
      <motion.div variants={item} className="grid gap-4 md:grid-cols-3">
        <MetricCard
          title="Total decisions"
          value={total}
          hint="All decisions you created."
          icon={<BarChart3 className="h-4 w-4" />}
        />
        <MetricCard
          title="Reviewed"
          value={reviewed}
          hint={`${Math.round(reviewedPct * 100)}% of decisions reviewed.`}
          icon={<TrendingUp className="h-4 w-4" />}
          progress={reviewedPct}
        />
        <MetricCard
          title="Review due"
          value={reviewDue}
          hint="Decisions waiting for an outcome review."
          icon={<ClipboardList className="h-4 w-4" />}
          progress={duePct}
        />
      </motion.div>

      {/* review banner */}
      <AnimatePresence>
        {reviewDue > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <motion.div
              animate={{ boxShadow: ["0 0 0 rgba(0,0,0,0)", "0 18px 60px -40px rgba(245,158,11,0.55)", "0 0 0 rgba(0,0,0,0)"] }}
              transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 1.2 }}
              className="rounded-2xl border border-amber-500/30 bg-amber-500/5 backdrop-blur-xl p-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded-xl border border-amber-500/20 bg-amber-500/10 p-2">
                    <AlertCircle className="h-5 w-5 text-amber-700 dark:text-amber-300" />
                  </div>
                  <div>
                    <p className="font-semibold">Review due</p>
                    <p className="text-sm text-muted-foreground">
                      You have {reviewDue} decision{reviewDue !== 1 ? "s" : ""} waiting for outcome review.
                    </p>
                  </div>
                </div>

                <Button asChild>
                  <Link href="/app/review">Open review queue</Link>
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* charts */}
      <div className="grid gap-6 md:grid-cols-2">
        {byCategory.length > 0 && (
          <motion.div variants={item}>
            <Card className="border-border/50 bg-background/60 backdrop-blur-xl shadow-sm">
              <CardHeader>
                <CardTitle>Avg outcome by category</CardTitle>
                <CardDescription>Average outcome score (1–10) per category</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={byCategory} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 10]} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="value" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {byMood.length > 0 && (
          <motion.div variants={item}>
            <Card className="border-border/50 bg-background/60 backdrop-blur-xl shadow-sm">
              <CardHeader>
                <CardTitle>Success rate by mood</CardTitle>
                <CardDescription>% of decisions that happened as expected, by mood</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={byMood}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={82}
                      label={({ name, value }) => `${name} ${value}%`}
                    >
                      {byMood.map((_: unknown, i: number) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>

      {scatter.length > 0 && (
        <motion.div variants={item}>
          <Card className="border-border/50 bg-background/60 backdrop-blur-xl shadow-sm">
            <CardHeader>
              <CardTitle>Confidence vs outcome</CardTitle>
              <CardDescription>How confidence relates to outcome score</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <ScatterChart margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
                  <XAxis dataKey="x" type="number" domain={[1, 10]} name="Confidence" tick={{ fontSize: 12 }} />
                  <YAxis dataKey="y" type="number" domain={[1, 10]} name="Outcome" tick={{ fontSize: 12 }} />
                  <ZAxis range={[50, 200]} />
                  <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                  <Scatter data={scatter} fill="hsl(var(--primary))" />
                </ScatterChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* patterns */}
      {patterns.length > 0 && (
        <motion.div variants={item} className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Your patterns</h2>
            <span className="text-xs text-muted-foreground">{patterns.length} insights</span>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {patterns.map((p, i) => (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.05 }}
                whileHover={{ y: -2 }}
              >
                <Card className="border-border/50 bg-background/60 backdrop-blur-xl shadow-sm">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      {p.title}
                    </CardTitle>
                    <CardDescription>{p.description}</CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
