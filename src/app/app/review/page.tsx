"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ClipboardList,
  CheckCircle,
  Sparkles,
  CalendarClock,
  Tag,
  ArrowUpRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { outcomeReviewSchema, type OutcomeReviewInput } from "@/lib/validations";

type Decision = {
  _id: string;
  title: string;
  category: string;
  chosenOptionLabel: string;
  status: string;
  followUpDate: string;
};

function useReviewQueue() {
  return useQuery({
    queryKey: ["decisions", { status: "REVIEW_DUE" }],
    queryFn: async () => {
      const res = await fetch("/api/decisions?status=REVIEW_DUE");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });
}

// ✅ Dummy data (only used when API returns 0 decisions)
const DUMMY_DECISIONS: Decision[] = [
  {
    _id: "demo-1",
    title: "Accept internship offer from a startup",
    category: "Career",
    chosenOptionLabel: "Option A",
    status: "REVIEW_DUE",
    followUpDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "demo-2",
    title: "Buy a new laptop for development",
    category: "Money",
    chosenOptionLabel: "Option B",
    status: "REVIEW_DUE",
    followUpDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "demo-3",
    title: "Focus on DSA vs building full-stack projects",
    category: "Learning",
    chosenOptionLabel: "Option A",
    status: "REVIEW_DUE",
    followUpDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

function pillClass(category: string) {
  switch (category) {
    case "Career":
      return "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20";
    case "Money":
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20";
    case "Health":
      return "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20";
    case "Relationships":
      return "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20";
    case "Learning":
      return "bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/20";
    default:
      return "bg-muted text-foreground border-border";
  }
}

export default function ReviewQueuePage() {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showDemo, setShowDemo] = useState(false);

  const { data, isLoading } = useReviewQueue();
  const apiDecisions: Decision[] = data?.decisions ?? [];

  // ✅ if API empty, you can toggle demo to showcase UI
  const decisions: Decision[] = useMemo(() => {
    if (apiDecisions.length > 0) return apiDecisions;
    return showDemo ? DUMMY_DECISIONS : [];
  }, [apiDecisions, showDemo]);

  const reviewMutation = useMutation({
    mutationFn: async ({ id, body }: { id: string; body: OutcomeReviewInput }) => {
      // ✅ If this is demo data, don’t call API — just close modal and refresh UI
      if (id.startsWith("demo-")) {
        return { ok: true };
      }

      const res = await fetch(`/api/decisions/${id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: (_, vars) => {
      // ✅ If demo, remove it from the list visually
      if (vars.id.startsWith("demo-")) {
        setSelectedId(null);
        // just hide demo after action (feels real)
        setShowDemo(false);
        return;
      }

      queryClient.invalidateQueries({ queryKey: ["decisions"] });
      queryClient.invalidateQueries({ queryKey: ["insights"] });
      setSelectedId(null);
    },
  });

  const reviewForm = useForm<OutcomeReviewInput>({
    resolver: zodResolver(outcomeReviewSchema),
    defaultValues: {
      happenedAsExpected: true,
      outcomeScore: 7,
      whatWorked: "",
      whatDidNot: "",
      lessons: "",
      wouldYouRepeat: true,
    },
  });

  const selected = decisions.find((d) => d._id === selectedId);

  const dueText = (iso: string) => {
    const d = new Date(iso);
    const days = Math.ceil((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24));
    if (days <= 0) return "Due today";
    if (days === 1) return "Due 1 day ago";
    return `Due ${days} days ago`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Review queue</h1>
          <p className="text-muted-foreground">
            Decisions due for outcome review
          </p>
        </div>

        {/* ✅ Demo toggle button when empty */}
        {apiDecisions.length === 0 && !isLoading && (
          <div className="flex gap-2">
            <Button
              type="button"
              variant={showDemo ? "secondary" : "outline"}
              onClick={() => setShowDemo((v) => !v)}
            >
              <Sparkles className="h-4 w-4 mr-2" />
              {showDemo ? "Hide demo data" : "Show demo data"}
            </Button>
            <Button asChild>
              <Link href="/app/decisions/new">
                New decision <ArrowUpRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>
        )}
      </div>

      {/* Top summary card */}
      {!isLoading && (
        <Card className="border-muted/60">
          <CardContent className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <ClipboardList className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">
                  {decisions.length} review{decisions.length === 1 ? "" : "s"} pending
                </p>
                <p className="text-sm text-muted-foreground">
                  Quick reviews help you learn faster from your decisions.
                </p>
              </div>
            </div>
            <Button variant="outline" asChild className="sm:self-end">
              <Link href="/app/decisions">View all decisions</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="py-6">
                <div className="h-6 bg-muted rounded w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : decisions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No decisions due for review.</p>
            <div className="flex gap-2 justify-center mt-3">
              <Button variant="outline" asChild>
                <Link href="/app/decisions">View all decisions</Link>
              </Button>
              <Button asChild>
                <Link href="/app/decisions/new">New decision</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {decisions.map((d, i) => (
              <motion.div
                key={d._id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card className="group overflow-hidden border-muted/60">
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <p className="font-medium truncate">{d.title}</p>
                          <span
                            className={`shrink-0 text-xs px-2 py-0.5 rounded-full border ${pillClass(
                              d.category
                            )}`}
                          >
                            <span className="inline-flex items-center gap-1">
                              <Tag className="h-3 w-3" />
                              {d.category}
                            </span>
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle className="h-4 w-4" />
                            Chose: <span className="font-medium text-foreground">{d.chosenOptionLabel}</span>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <CalendarClock className="h-4 w-4" />
                            {dueText(d.followUpDate)}
                          </span>
                          <span className="hidden sm:inline">·</span>
                          <span>
                            Follow-up: {new Date(d.followUpDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2 shrink-0">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/app/decisions/${d._id}`}>View</Link>
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedId(d._id);
                            reviewForm.reset();
                          }}
                          className="group-hover:translate-y-0 transition-transform"
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Quick review
                        </Button>
                      </div>
                    </div>
                  </CardContent>

                  {/* Subtle animated accent bar */}
                  <motion.div
                    layoutId={`bar-${d._id}`}
                    className="h-1 w-full bg-primary/40"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    style={{ transformOrigin: "left" }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                  />
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Review modal */}
      <Dialog open={!!selectedId} onOpenChange={(open) => !open && setSelectedId(null)}>
        <DialogContent showClose={true}>
          <DialogHeader>
            <DialogTitle>Quick review</DialogTitle>
            <DialogDescription>{selected?.title}</DialogDescription>
          </DialogHeader>

          {selected && (
            <form
              onSubmit={reviewForm.handleSubmit((data) =>
                reviewMutation.mutate({ id: selected._id, body: data })
              )}
              className="space-y-4"
            >
              <div className="flex items-center gap-2">
                <input type="checkbox" id="qr-happened" {...reviewForm.register("happenedAsExpected")} />
                <Label htmlFor="qr-happened">Happened as expected</Label>
              </div>

              <div className="space-y-2">
                <Label>Outcome score (1–10)</Label>
                <Input
                  type="number"
                  min={1}
                  max={10}
                  {...reviewForm.register("outcomeScore", { valueAsNumber: true })}
                />
              </div>

              <div className="space-y-2">
                <Label>What worked (optional)</Label>
                <Textarea {...reviewForm.register("whatWorked")} rows={2} />
              </div>

              <div className="space-y-2">
                <Label>What didn&apos;t (optional)</Label>
                <Textarea {...reviewForm.register("whatDidNot")} rows={2} />
              </div>

              <div className="space-y-2">
                <Label>Lessons (optional)</Label>
                <Textarea {...reviewForm.register("lessons")} rows={2} />
              </div>

              <div className="flex items-center gap-2">
                <input type="checkbox" id="qr-repeat" {...reviewForm.register("wouldYouRepeat")} />
                <Label htmlFor="qr-repeat">Would repeat</Label>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setSelectedId(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={reviewMutation.isPending}>
                  {reviewMutation.isPending ? "Saving…" : selected._id.startsWith("demo-") ? "Submit (demo)" : "Submit"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
    