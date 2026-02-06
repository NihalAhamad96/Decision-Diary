"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Plus, Filter, Sparkles, CalendarDays, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { categories, moods } from "@/lib/validations";
import { cn } from "@/lib/utils";

type Decision = {
  _id: string;
  title: string;
  description?: string;
  category: string;
  chosenOptionLabel: string;
  confidence: number;
  mood: string;
  status: string;
  followUpDate: string;
  createdAt: string;
  outcomeReview?: { outcomeScore: number };
};

function useDecisions(params: {
  q?: string;
  category?: string;
  mood?: string;
  status?: string;
  sort?: string;
  order?: string;
}) {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.category) search.set("category", params.category);
  if (params.mood) search.set("mood", params.mood);
  if (params.status) search.set("status", params.status);
  if (params.sort) search.set("sort", params.sort);
  if (params.order) search.set("order", params.order);

  return useQuery({
    queryKey: ["decisions", params],
    queryFn: async () => {
      const res = await fetch(`/api/decisions?${search}`);
      if (!res.ok) throw new Error("Failed to load");
      return res.json();
    },
  });
}

const page = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};
const item = {
  hidden: { opacity: 0, y: 10, filter: "blur(6px)" as any },
  show: { opacity: 1, y: 0, filter: "blur(0px)" as any, transition: { duration: 0.4, ease: "easeOut" } },
};

function badgeVariant(status: string) {
  if (status === "REVIEW_DUE") return "warning";
  if (status === "CLOSED") return "success";
  return "secondary";
}

export default function DecisionsPage() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string>("");
  const [mood, setMood] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [sort, setSort] = useState("createdAt");
  const [order, setOrder] = useState<"asc" | "desc">("desc");

  const { data, isLoading } = useDecisions({
    q: q || undefined,
    category: category || undefined,
    mood: mood || undefined,
    status: status || undefined,
    sort,
    order,
  });

  const decisions: Decision[] = useMemo(() => data?.decisions ?? [], [data]);

  const stats = useMemo(() => {
    const open = decisions.filter((d) => d.status === "OPEN").length;
    const review = decisions.filter((d) => d.status === "REVIEW_DUE").length;
    const closed = decisions.filter((d) => d.status === "CLOSED").length;
    return { open, review, closed };
  }, [decisions]);

  return (
    <motion.div variants={page} initial="hidden" animate="show" className="relative space-y-6">
      {/* background glow */}
      <div className="pointer-events-none absolute -inset-6 -z-10">
        <div className="absolute -top-10 left-6 h-48 w-48 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute top-20 right-2 h-56 w-56 rounded-full bg-fuchsia-500/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-cyan-500/10 blur-3xl" />
      </div>

      {/* header */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Decisions</h1>
            <Badge variant="outline" className="gap-1">
              <Sparkles className="h-3.5 w-3.5" />
              {decisions.length} total
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Search, filter, and review outcomes — build better instincts over time.
          </p>

          {/* quick stats */}
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge variant="secondary">Open {stats.open}</Badge>
            <Badge variant="warning">Review due {stats.review}</Badge>
            <Badge variant="success">Closed {stats.closed}</Badge>
          </div>
        </div>

        <motion.div variants={item} className="flex gap-2">
          <Button asChild variant="gradient" glow="color">
            <Link href="/app/decisions/new">
              <Plus className="h-4 w-4 mr-2" />
              New decision
            </Link>
          </Button>
        </motion.div>
      </motion.div>

      {/* filters */}
      <motion.div variants={item}>
        <Card className="border-border/50 bg-background/60 backdrop-blur-xl shadow-sm overflow-hidden">
          <CardContent className="pt-4">
            <motion.div
              initial={false}
              className="flex flex-col md:flex-row gap-3"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search title, description, outcome..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  className="pl-9"
                />
              </div>

              <Select value={category || "all"} onValueChange={(v) => setCategory(v === "all" ? "" : v)}>
                <SelectTrigger className="w-full md:w-[150px]">
                  <Filter className="h-4 w-4 mr-1" />
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={mood || "all"} onValueChange={(v) => setMood(v === "all" ? "" : v)}>
                <SelectTrigger className="w-full md:w-[140px]">
                  <SelectValue placeholder="Mood" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  {moods.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={status || "all"} onValueChange={(v) => setStatus(v === "all" ? "" : v)}>
                <SelectTrigger className="w-full md:w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="OPEN">Open</SelectItem>
                  <SelectItem value="REVIEW_DUE">Review due</SelectItem>
                  <SelectItem value="CLOSED">Closed</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={`${sort}-${order}`}
                onValueChange={(v) => {
                  const [s, o] = v.split("-");
                  setSort(s);
                  setOrder((o as "asc" | "desc") || "desc");
                }}
              >
                <SelectTrigger className="w-full md:w-[170px]">
                  <SelectValue placeholder="Sort" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="createdAt-desc">Newest first</SelectItem>
                  <SelectItem value="createdAt-asc">Oldest first</SelectItem>
                  <SelectItem value="followUpDate-asc">Follow-up soon</SelectItem>
                  <SelectItem value="followUpDate-desc">Follow-up later</SelectItem>
                </SelectContent>
              </Select>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>

      {/* list */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="py-6">
                <div className="h-6 bg-muted rounded w-3/4" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <motion.div variants={item} className="space-y-3">
          <AnimatePresence mode="popLayout">
            {decisions.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                <Card className="border-border/50 bg-background/60 backdrop-blur-xl">
                  <CardContent className="py-12 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
                      <Sparkles className="h-5 w-5 text-primary" />
                    </div>
                    <p className="text-muted-foreground">
                      No decisions match your filters.
                    </p>
                    <Button asChild variant="link" className="mt-2">
                      <Link href="/app/decisions/new">Create one</Link>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              decisions.map((d, i) => {
                const isReview = d.status === "REVIEW_DUE";

                return (
                  <motion.div
                    key={d._id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <Link href={`/app/decisions/${d._id}`} className="block">
                      <motion.div
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.995 }}
                        className={cn(
                          "group rounded-2xl border border-border/50 bg-background/60 backdrop-blur-xl shadow-sm",
                          "transition-all duration-300",
                          "hover:shadow-[0_18px_60px_-30px_rgba(0,0,0,0.55)]"
                        )}
                      >
                        {/* glow layer */}
                        <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <div className="absolute -top-10 left-6 h-24 w-24 rounded-full bg-indigo-500/15 blur-2xl" />
                          <div className="absolute top-10 right-10 h-24 w-24 rounded-full bg-fuchsia-500/10 blur-2xl" />
                        </div>

                        <CardContent className="relative py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="font-semibold truncate">{d.title}</span>

                              {/* animated review badge */}
                              {isReview ? (
                                <motion.div
                                  initial={{ scale: 0.98 }}
                                  animate={{ scale: [0.98, 1.03, 0.99, 1] }}
                                  transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.1 }}
                                >
                                  <Badge variant="warning">REVIEW DUE</Badge>
                                </motion.div>
                              ) : (
                                <Badge variant={badgeVariant(d.status)}>
                                  {d.status.replace("_", " ")}
                                </Badge>
                              )}

                              <Badge variant="outline">{d.category}</Badge>

                              {d.outcomeReview != null && (
                                <Badge variant="outline">
                                  Outcome {d.outcomeReview.outcomeScore}/10
                                </Badge>
                              )}
                            </div>

                            {d.description && (
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {d.description}
                              </p>
                            )}

                            <p className="text-xs text-muted-foreground mt-1">
                              Chose: <span className="text-foreground/80">{d.chosenOptionLabel}</span>{" "}
                              · Confidence <span className="text-foreground/80">{d.confidence}/10</span>{" "}
                              · Mood <span className="text-foreground/80">{d.mood}</span>
                            </p>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                            <div className="text-xs text-muted-foreground inline-flex items-center gap-1">
                              <CalendarDays className="h-4 w-4" />
                              {new Date(d.followUpDate).toLocaleDateString()}
                            </div>

                            <div className="inline-flex items-center gap-1 text-xs text-muted-foreground group-hover:text-foreground/80 transition-colors">
                              View <ArrowUpRight className="h-4 w-4" />
                            </div>
                          </div>
                        </CardContent>
                      </motion.div>
                    </Link>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </motion.div>
  );
}
