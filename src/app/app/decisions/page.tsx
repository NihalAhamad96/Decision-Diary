"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Plus, Filter } from "lucide-react";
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

function useDecisions(params: { q?: string; category?: string; mood?: string; status?: string; sort?: string; order?: string }) {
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

export default function DecisionsPage() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string>("");
  const [mood, setMood] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [sort, setSort] = useState("createdAt");
  const [order, setOrder] = useState<"asc" | "desc">("desc");

  const { data, isLoading } = useDecisions({ q: q || undefined, category: category || undefined, mood: mood || undefined, status: status || undefined, sort, order });
  const decisions: Decision[] = useMemo(() => data?.decisions ?? [], [data]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Decisions</h1>
        <Button asChild>
          <Link href="/app/decisions/new">
            <Plus className="h-4 w-4 mr-2" />
            New decision
          </Link>
        </Button>
      </div>

      <Card className="glass-card border-border/50">
        <CardContent className="pt-4">
          <div className="flex flex-col md:flex-row gap-3">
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
              <SelectTrigger className="w-full md:w-[140px]">
                <Filter className="h-4 w-4 mr-1" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={mood || "all"} onValueChange={(v) => setMood(v === "all" ? "" : v)}>
              <SelectTrigger className="w-full md:w-[130px]">
                <SelectValue placeholder="Mood" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {moods.map((m) => (
                  <SelectItem key={m} value={m}>{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={status || "all"} onValueChange={(v) => setStatus(v === "all" ? "" : v)}>
              <SelectTrigger className="w-full md:w-[130px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="OPEN">Open</SelectItem>
                <SelectItem value="REVIEW_DUE">Review due</SelectItem>
                <SelectItem value="CLOSED">Closed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={`${sort}-${order}`} onValueChange={(v) => { const [s, o] = v.split("-"); setSort(s); setOrder((o as "asc" | "desc") || "desc"); }}>
              <SelectTrigger className="w-full md:w-[160px]">
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt-desc">Newest first</SelectItem>
                <SelectItem value="createdAt-asc">Oldest first</SelectItem>
                <SelectItem value="followUpDate-asc">Follow-up soon</SelectItem>
                <SelectItem value="followUpDate-desc">Follow-up later</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse"><CardContent className="py-6"><div className="h-6 bg-muted rounded w-3/4" /></CardContent></Card>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {decisions.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground">
                    No decisions match your filters. <Link href="/app/decisions/new" className="text-primary hover:underline">Create one</Link>.
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              decisions.map((d, i) => (
                <motion.div
                  key={d._id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <Link href={`/app/decisions/${d._id}`}>
                    <Card className="glass-card border-border/50 hover:shadow-md transition-all cursor-pointer">
                      <CardContent className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="font-medium truncate">{d.title}</span>
                            <Badge variant={d.status === "REVIEW_DUE" ? "warning" : d.status === "CLOSED" ? "success" : "secondary"}>
                              {d.status.replace("_", " ")}
                            </Badge>
                            <Badge variant="outline">{d.category}</Badge>
                          </div>
                          {d.description && <p className="text-sm text-muted-foreground line-clamp-1">{d.description}</p>}
                          <p className="text-xs text-muted-foreground mt-1">
                            Chose: {d.chosenOptionLabel} · Confidence {d.confidence}/10 · {d.mood}
                            {d.outcomeReview != null && ` · Outcome ${d.outcomeReview.outcomeScore}/10`}
                          </p>
                        </div>
                        <div className="text-xs text-muted-foreground shrink-0">
                          Follow-up: {new Date(d.followUpDate).toLocaleDateString()}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
