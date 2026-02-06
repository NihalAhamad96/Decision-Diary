"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle,
  Sparkles,
  Calendar,
  Clock,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { cn } from "@/lib/utils"; // ✅ FIX 1: missing import

type Decision = {
  _id: string;
  title: string;
  description?: string;
  category: string;
  options: { label: string; pros: string[]; cons: string[] }[];
  chosenOptionLabel: string;
  confidence: number;
  mood: string;
  contextTags: string[];
  expectedOutcome: string;
  followUpDate: string;
  status: string;
  createdAt: string;
  outcomeReview?: {
    happenedAsExpected: boolean;
    outcomeScore: number;
    whatWorked?: string;
    whatDidNot?: string;
    lessons?: string;
    wouldYouRepeat: boolean;
    reviewedAt: string;
  };
};

function useDecision(id: string | null) {
  return useQuery({
    queryKey: ["decision", id],
    queryFn: async () => {
      const res = await fetch(`/api/decisions/${id}`);
      if (!res.ok) throw new Error("Not found");
      return res.json();
    },
    enabled: !!id,
  });
}

const page = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.04 },
  },
};

const item = {
  hidden: { opacity: 0, y: 10, filter: "blur(6px)" as any },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)" as any,
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString();
}

export default function DecisionDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const queryClient = useQueryClient();
  const [reviewOpen, setReviewOpen] = useState(false);
  const [expandedOption, setExpandedOption] = useState<string | null>(null);

  const { data, isLoading, error, isError } = useDecision(id);
  const decision: Decision | null = data?.decision ?? null;

  // ✅ FIX 2: loading should ONLY depend on isLoading
  if (isLoading) {
    return (
      <div className="space-y-4 max-w-3xl">
        <div className="h-10 w-64 bg-muted rounded-xl animate-pulse" />
        <Card>
          <CardContent className="py-12">
            <div className="h-40 bg-muted rounded-xl animate-pulse" />
          </CardContent>
        </Card>
      </div>
    );
  }

  // ✅ FIX 3: handle error OR missing decision cleanly
  if (isError || error || !decision) {
    return (
      <Card className="max-w-3xl">
        <CardContent className="pt-6">
          <p className="text-muted-foreground">Decision not found.</p>
          <Button variant="link" asChild className="mt-2">
            <Link href="/app/decisions">Back to list</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const canReview = decision.status === "REVIEW_DUE" && !decision.outcomeReview;

  const statusBadge = useMemo(() => {
    if (decision.status === "REVIEW_DUE")
      return { variant: "warning" as const, label: "Review due" };
    if (decision.status === "CLOSED")
      return { variant: "success" as const, label: "Closed" };
    return {
      variant: "secondary" as const,
      label: decision.status.replaceAll("_", " "),
    };
  }, [decision.status]);

  const reviewMutation = useMutation({
    mutationFn: async (body: OutcomeReviewInput) => {
      const res = await fetch(`/api/decisions/${id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      // ✅ Better error visibility
      if (!res.ok) {
        const msg = await res.text().catch(() => "");
        throw new Error(msg || "Failed");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["decision", id] });
      queryClient.invalidateQueries({ queryKey: ["decisions"] });
      queryClient.invalidateQueries({ queryKey: ["insights"] });
      setReviewOpen(false);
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
    mode: "onSubmit",
  });

  const happenedAsExpected = reviewForm.watch("happenedAsExpected");
  const wouldYouRepeat = reviewForm.watch("wouldYouRepeat");

  return (
    <motion.div
      variants={page}
      initial="hidden"
      animate="show"
      className="relative space-y-6 max-w-3xl"
    >
      {/* background glow */}
      <div className="pointer-events-none absolute -inset-6 -z-10">
        <div className="absolute -top-10 left-6 h-48 w-48 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute top-20 right-2 h-56 w-56 rounded-full bg-fuchsia-500/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-cyan-500/10 blur-3xl" />
      </div>

      {/* header */}
      <motion.div variants={item} className="flex items-start gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/app/decisions" aria-label="Back">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight truncate">
              {decision.title}
            </h1>

            {canReview && (
              <motion.div
                initial={{ scale: 0.96, opacity: 0.8 }}
                animate={{ scale: [0.96, 1.02, 0.98, 1], opacity: 1 }}
                transition={{
                  duration: 1.6,
                  repeat: Infinity,
                  repeatDelay: 1.2,
                }}
              >
                <Badge variant="warning" className="gap-1">
                  <Sparkles className="h-3.5 w-3.5" />
                  Review due
                </Badge>
              </motion.div>
            )}
          </div>

          <div className="mt-2 flex flex-wrap gap-2">
            <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
            <Badge variant="outline">{decision.category}</Badge>
            <Badge variant="outline">Confidence {decision.confidence}/10</Badge>
            <Badge variant="outline">{decision.mood}</Badge>
          </div>

          <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              Follow-up {formatDate(decision.followUpDate)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              Created {formatDate(decision.createdAt)}
            </span>
          </div>
        </div>

        {canReview && (
          <motion.div variants={item} className="hidden sm:block">
            <Button
              onClick={() => setReviewOpen(true)}
              variant="gradient"
              glow="color"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Review
            </Button>
          </motion.div>
        )}
      </motion.div>

      {/* description */}
      <AnimatePresence>
        {decision.description && (
          <motion.div variants={item}>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Description</CardTitle>
                <CardDescription>
                  Context for why you made this decision.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                  {decision.description}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* options */}
      <motion.div variants={item}>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Options</CardTitle>
            <CardDescription>
              Hover to explore. Click an option to expand pros/cons.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-3">
            {decision.options?.map((opt, idx) => {
              const chosen = opt.label === decision.chosenOptionLabel;
              const open = expandedOption === opt.label;

              return (
                <motion.button
                  key={opt.label}
                  type="button"
                  onClick={() => setExpandedOption(open ? null : opt.label)}
                  initial={false}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  className={cn(
                    "w-full text-left rounded-2xl border p-4 transition-all",
                    "bg-background/60 backdrop-blur-md",
                    chosen
                      ? "border-primary/50 shadow-[0_18px_50px_-30px_rgba(99,102,241,0.55)]"
                      : "border-border/60 hover:border-border",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold truncate">
                          {opt.label}
                        </span>
                        {chosen && <Badge>Chosen</Badge>}
                        <Badge
                          variant="outline"
                          className="hidden sm:inline-flex"
                        >
                          Option {idx + 1}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Tap to {open ? "collapse" : "expand"} pros & cons
                      </p>
                    </div>

                    <motion.div
                      animate={{ rotate: open ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="shrink-0 text-muted-foreground"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </motion.div>
                  </div>

                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <div className="mt-4 grid gap-3 md:grid-cols-2 text-sm">
                          <div className="rounded-xl border bg-emerald-500/5 border-emerald-500/20 p-3">
                            <div className="font-semibold text-emerald-700 dark:text-emerald-300">
                              Pros
                            </div>
                            <ul className="mt-2 list-disc list-inside text-muted-foreground space-y-1">
                              {opt.pros?.map((p, i) => (
                                <li key={i}>{p}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="rounded-xl border bg-red-500/5 border-red-500/20 p-3">
                            <div className="font-semibold text-red-700 dark:text-red-300">
                              Cons
                            </div>
                            <ul className="mt-2 list-disc list-inside text-muted-foreground space-y-1">
                              {opt.cons?.map((c, i) => (
                                <li key={i}>{c}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </CardContent>
        </Card>
      </motion.div>

      {/* expected outcome */}
      {decision.expectedOutcome && (
        <motion.div variants={item}>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Expected outcome</CardTitle>
              <CardDescription>What you hoped would happen.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                {decision.expectedOutcome}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* review CTA for mobile */}
      {canReview && (
        <motion.div variants={item} className="sm:hidden">
          <Button
            onClick={() => setReviewOpen(true)}
            className="w-full"
            variant="gradient"
            glow="color"
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Submit outcome review
          </Button>
        </motion.div>
      )}

      {/* outcome review display */}
      {decision.outcomeReview && (
        <motion.div variants={item}>
          <Card className="border-emerald-500/30 bg-emerald-500/5">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Outcome review
              </CardTitle>
              <CardDescription>
                Reviewed {formatDate(decision.outcomeReview.reviewedAt)}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex flex-wrap gap-2">
                <Badge
                  variant={
                    decision.outcomeReview.happenedAsExpected
                      ? "success"
                      : "warning"
                  }
                >
                  {decision.outcomeReview.happenedAsExpected
                    ? "As expected"
                    : "Unexpected"}
                </Badge>
                <Badge variant="outline">
                  Score {decision.outcomeReview.outcomeScore}/10
                </Badge>
                <Badge variant="outline">
                  {decision.outcomeReview.wouldYouRepeat
                    ? "Would repeat"
                    : "Would not repeat"}
                </Badge>
              </div>

              {decision.outcomeReview.whatWorked && (
                <p>
                  <strong>What worked:</strong> {decision.outcomeReview.whatWorked}
                </p>
              )}
              {decision.outcomeReview.whatDidNot && (
                <p>
                  <strong>What didn&apos;t:</strong>{" "}
                  {decision.outcomeReview.whatDidNot}
                </p>
              )}
              {decision.outcomeReview.lessons && (
                <p>
                  <strong>Lessons:</strong> {decision.outcomeReview.lessons}
                </p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* dialog */}
      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent showClose>
          <DialogHeader>
            <DialogTitle>Outcome review</DialogTitle>
            <DialogDescription>How did this decision turn out?</DialogDescription>
          </DialogHeader>

          <motion.form
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={reviewForm.handleSubmit((values) =>
              reviewMutation.mutate(values)
            )}
            className="space-y-4"
          >
            {/* checkbox row */}
            <div className="flex items-center justify-between gap-3 rounded-xl border bg-muted/30 p-3">
              <div>
                <Label htmlFor="happenedAsExpected">Happened as expected</Label>
                <p className="text-xs text-muted-foreground">
                  Quickly mark if the outcome matched your expectation.
                </p>
              </div>

              {/* ✅ safer checkbox */}
              <input
                className="h-4 w-4 accent-primary"
                type="checkbox"
                id="happenedAsExpected"
                checked={!!happenedAsExpected}
                onChange={(e) =>
                  reviewForm.setValue("happenedAsExpected", e.target.checked, {
                    shouldDirty: true,
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Outcome score (1–10)</Label>
              <Input
                type="number"
                min={1}
                max={10}
                {...reviewForm.register("outcomeScore", { valueAsNumber: true })}
              />
              <p className="text-xs text-muted-foreground">
                Be honest — this is for future-you.
              </p>
            </div>

            <div className="grid gap-3">
              <div className="space-y-2">
                <Label>What worked (optional)</Label>
                <Textarea
                  autoGrow
                  showCount
                  maxLength={300}
                  {...reviewForm.register("whatWorked")}
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label>What didn&apos;t (optional)</Label>
                <Textarea
                  autoGrow
                  showCount
                  maxLength={300}
                  {...reviewForm.register("whatDidNot")}
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label>Lessons (optional)</Label>
                <Textarea
                  autoGrow
                  showCount
                  maxLength={300}
                  {...reviewForm.register("lessons")}
                  rows={2}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border bg-muted/30 p-3">
              <div>
                <Label htmlFor="wouldYouRepeat">Would you repeat this choice?</Label>
                <p className="text-xs text-muted-foreground">
                  Helps your future decisions.
                </p>
              </div>

              {/* ✅ safer checkbox */}
              <input
                className="h-4 w-4 accent-primary"
                type="checkbox"
                id="wouldYouRepeat"
                checked={!!wouldYouRepeat}
                onChange={(e) =>
                  reviewForm.setValue("wouldYouRepeat", e.target.checked, {
                    shouldDirty: true,
                  })
                }
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setReviewOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="gradient"
                glow="color"
                disabled={reviewMutation.isPending}
              >
                {reviewMutation.isPending ? "Saving…" : "Submit review"}
              </Button>
            </DialogFooter>
          </motion.form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
