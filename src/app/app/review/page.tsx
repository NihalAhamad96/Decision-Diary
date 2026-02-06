"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ClipboardList, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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

export default function ReviewQueuePage() {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data, isLoading } = useReviewQueue();
  const decisions: Decision[] = data?.decisions ?? [];

  const reviewMutation = useMutation({
    mutationFn: async ({ id, body }: { id: string; body: OutcomeReviewInput }) => {
      const res = await fetch(`/api/decisions/${id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: () => {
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Review queue</h1>
        <p className="text-muted-foreground">Decisions due for outcome review</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse"><CardContent className="py-6"><div className="h-6 bg-muted rounded w-2/3" /></CardContent></Card>
          ))}
        </div>
      ) : decisions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No decisions due for review.</p>
            <Button variant="outline" asChild className="mt-3">
              <Link href="/app/decisions">View all decisions</Link>
            </Button>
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
                <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{d.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {d.category} · Chose: {d.chosenOptionLabel} · Follow-up: {new Date(d.followUpDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/app/decisions/${d._id}`}>View</Link>
                    </Button>
                    <Button size="sm" onClick={() => { setSelectedId(d._id); reviewForm.reset(); }}>
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Quick review
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Dialog open={!!selectedId} onOpenChange={(open) => !open && setSelectedId(null)}>
        <DialogContent showClose={true}>
          <DialogHeader>
            <DialogTitle>Quick review</DialogTitle>
            <DialogDescription>{selected?.title}</DialogDescription>
          </DialogHeader>
          {selected && (
            <form
              onSubmit={reviewForm.handleSubmit((data) => reviewMutation.mutate({ id: selected._id, body: data }))}
              className="space-y-4"
            >
              <div className="flex items-center gap-2">
                <input type="checkbox" id="qr-happened" {...reviewForm.register("happenedAsExpected")} />
                <Label htmlFor="qr-happened">Happened as expected</Label>
              </div>
              <div className="space-y-2">
                <Label>Outcome score (1–10)</Label>
                <Input type="number" min={1} max={10} {...reviewForm.register("outcomeScore", { valueAsNumber: true })} />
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
                <Button type="button" variant="outline" onClick={() => setSelectedId(null)}>Cancel</Button>
                <Button type="submit" disabled={reviewMutation.isPending}>
                  {reviewMutation.isPending ? "Saving…" : "Submit"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
