"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { outcomeReviewSchema, type OutcomeReviewInput } from "@/lib/validations";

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

export default function DecisionDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const queryClient = useQueryClient();
  const [reviewOpen, setReviewOpen] = useState(false);

  const { data, isLoading, error } = useDecision(id);
  const decision: Decision | null = data?.decision ?? null;

  const reviewMutation = useMutation({
    mutationFn: async (body: OutcomeReviewInput) => {
      const res = await fetch(`/api/decisions/${id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Failed");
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
  });

  if (isLoading || !decision) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <Card><CardContent className="py-12"><div className="h-32 bg-muted rounded animate-pulse" /></CardContent></Card>
      </div>
    );
  }
  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-muted-foreground">Decision not found.</p>
          <Button variant="link" asChild className="mt-2"><Link href="/app/decisions">Back to list</Link></Button>
        </CardContent>
      </Card>
    );
  }

  const canReview = decision.status === "REVIEW_DUE" && !decision.outcomeReview;

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/app/decisions"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <h1 className="text-2xl font-bold tracking-tight truncate">{decision.title}</h1>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <div className="flex flex-wrap gap-2">
          <Badge variant={decision.status === "REVIEW_DUE" ? "warning" : decision.status === "CLOSED" ? "success" : "secondary"}>
            {decision.status.replace("_", " ")}
          </Badge>
          <Badge variant="outline">{decision.category}</Badge>
          <Badge variant="outline">Confidence {decision.confidence}/10</Badge>
          <Badge variant="outline">{decision.mood}</Badge>
        </div>

        {decision.description && (
          <Card>
            <CardHeader><CardTitle className="text-base">Description</CardTitle></CardHeader>
            <CardContent><p className="text-muted-foreground whitespace-pre-wrap">{decision.description}</p></CardContent>
          </Card>
        )}

        <Card>
          <CardHeader><CardTitle className="text-base">Options</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {decision.options?.map((opt) => (
              <div
                key={opt.label}
                className={`p-4 rounded-xl border ${opt.label === decision.chosenOptionLabel ? "border-primary bg-primary/5" : "bg-muted/30"}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-medium">{opt.label}</span>
                  {opt.label === decision.chosenOptionLabel && (
                    <Badge>Chosen</Badge>
                  )}
                </div>
                <div className="grid md:grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-green-600 dark:text-green-400 font-medium">Pros</span>
                    <ul className="list-disc list-inside text-muted-foreground">{opt.pros?.map((p, i) => <li key={i}>{p}</li>)}</ul>
                  </div>
                  <div>
                    <span className="text-red-600 dark:text-red-400 font-medium">Cons</span>
                    <ul className="list-disc list-inside text-muted-foreground">{opt.cons?.map((c, i) => <li key={i}>{c}</li>)}</ul>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {decision.expectedOutcome && (
          <Card>
            <CardHeader><CardTitle className="text-base">Expected outcome</CardTitle></CardHeader>
            <CardContent><p className="text-muted-foreground">{decision.expectedOutcome}</p></CardContent>
          </Card>
        )}

        <p className="text-sm text-muted-foreground">
          Follow-up: {new Date(decision.followUpDate).toLocaleDateString()} · Created {new Date(decision.createdAt).toLocaleDateString()}
        </p>

        {canReview && (
          <Button onClick={() => setReviewOpen(true)} className="w-full sm:w-auto">
            <CheckCircle className="h-4 w-4 mr-2" />
            Submit outcome review
          </Button>
        )}

        {decision.outcomeReview && (
          <Card className="border-emerald-500/30 bg-emerald-500/5">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Outcome review
              </CardTitle>
              <CardDescription>Reviewed {new Date(decision.outcomeReview.reviewedAt).toLocaleDateString()}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <p><strong>Happened as expected:</strong> {decision.outcomeReview.happenedAsExpected ? "Yes" : "No"}</p>
              <p><strong>Outcome score:</strong> {decision.outcomeReview.outcomeScore}/10</p>
              <p><strong>Would repeat:</strong> {decision.outcomeReview.wouldYouRepeat ? "Yes" : "No"}</p>
              {decision.outcomeReview.whatWorked && <p><strong>What worked:</strong> {decision.outcomeReview.whatWorked}</p>}
              {decision.outcomeReview.whatDidNot && <p><strong>What didn&apos;t:</strong> {decision.outcomeReview.whatDidNot}</p>}
              {decision.outcomeReview.lessons && <p><strong>Lessons:</strong> {decision.outcomeReview.lessons}</p>}
            </CardContent>
          </Card>
        )}
      </motion.div>

      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent showClose={true}>
          <DialogHeader>
            <DialogTitle>Outcome review</DialogTitle>
            <DialogDescription>How did this decision turn out?</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={reviewForm.handleSubmit((data) => reviewMutation.mutate(data))}
            className="space-y-4"
          >
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="happenedAsExpected"
                {...reviewForm.register("happenedAsExpected")}
              />
              <Label htmlFor="happenedAsExpected">Happened as expected</Label>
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
              <input type="checkbox" id="wouldYouRepeat" {...reviewForm.register("wouldYouRepeat")} />
              <Label htmlFor="wouldYouRepeat">Would you make the same choice again?</Label>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setReviewOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={reviewMutation.isPending}>
                {reviewMutation.isPending ? "Saving…" : "Submit review"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
