"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { categories, moods, decisionSchema, type DecisionInput } from "@/lib/validations";
import { getDefaultFollowUpDate } from "@/lib/utils";

const STEPS = ["Basics", "Options", "Choice & context", "Review"];

export default function NewDecisionPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(0);
  const defaultDate = getDefaultFollowUpDate();
  const defaultOption = { label: "", pros: [""], cons: [""] };

  type FormDecision = Omit<DecisionInput, "followUpDate"> & { followUpDate: string | Date; options: { label: string; pros: string[]; cons: string[] }[] };
  const form = useForm<FormDecision>({
    resolver: zodResolver(decisionSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "Other",
      options: [defaultOption],
      chosenOptionLabel: "",
      confidence: 5,
      mood: "Neutral",
      contextTags: [],
      expectedOutcome: "",
      followUpDate: defaultDate.toISOString().slice(0, 10),
    },
  });

  const addOption = () => {
    form.setValue("options", [...form.getValues("options"), { label: "", pros: [""], cons: [""] }]);
  };
  const removeOption = (index: number) => {
    const opts = form.getValues("options").filter((_, i) => i !== index);
    form.setValue("options", opts.length ? opts : [defaultOption]);
  };

  const createMutation = useMutation({
    mutationFn: async (data: DecisionInput) => {
      const res = await fetch("/api/decisions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          followUpDate: data.followUpDate ?? defaultDate,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to create");
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["decisions"] });
      queryClient.invalidateQueries({ queryKey: ["insights"] });
      router.push(`/app/decisions/${data.decision._id}`);
    },
  });

  const onSubmit = form.handleSubmit((data) => {
    const payload: DecisionInput = {
      ...data,
      options: data.options.map((o) => ({
        label: o.label,
        pros: o.pros.filter(Boolean),
        cons: o.cons.filter(Boolean),
      })).filter((o) => o.label.trim()),
      contextTags: Array.isArray(data.contextTags) ? data.contextTags : [],
      followUpDate: data.followUpDate ? new Date(data.followUpDate as unknown as string) : getDefaultFollowUpDate(),
    };
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
      return;
    }
    createMutation.mutate(payload);
  });

  const options = form.watch("options") || [defaultOption];
  const chosenOptionLabel = form.watch("chosenOptionLabel");

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">New decision</h1>
        <p className="text-muted-foreground">Capture your decision step by step</p>
      </div>

      <div className="flex gap-2">
        {STEPS.map((label, i) => (
          <div
            key={label}
            className={`h-2 flex-1 rounded-full transition-colors ${i <= step ? "bg-primary" : "bg-muted"}`}
            aria-current={i === step ? "step" : undefined}
          />
        ))}
      </div>

      <form onSubmit={onSubmit}>
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <Card>
                <CardHeader>
                  <CardTitle>Basics</CardTitle>
                  <CardDescription>Title, category, and description</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input {...form.register("title")} placeholder="e.g. Accept new job offer" />
                    {form.formState.errors.title && <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select value={form.watch("category")} onValueChange={(v) => form.setValue("category", v as DecisionInput["category"])}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Description (optional)</Label>
                    <Textarea {...form.register("description")} placeholder="Context for this decision" rows={3} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <Card>
                <CardHeader>
                  <CardTitle>Options</CardTitle>
                  <CardDescription>List options with pros and cons</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {options.map((_, index) => (
                    <div key={index} className="p-4 rounded-lg border space-y-2">
                      <div className="flex justify-between items-center">
                        <Label>Option {index + 1}</Label>
                        {options.length > 1 && (
                          <Button type="button" variant="ghost" size="sm" onClick={() => removeOption(index)}>Remove</Button>
                        )}
                      </div>
                      <Input
                        placeholder="Option label"
                        {...form.register(`options.${index}.label`)}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label className="text-xs">Pros</Label>
                          {form.watch(`options.${index}.pros`)?.map((_, pi) => (
                            <Input key={pi} placeholder="Pro" {...form.register(`options.${index}.pros.${pi}`)} className="mt-1" />
                          ))}
                          <Button type="button" variant="outline" size="sm" className="mt-1" onClick={() => {
                            const pros = form.getValues(`options.${index}.pros`) || [""];
                            form.setValue(`options.${index}.pros`, [...pros, ""]);
                          }}>+ Pro</Button>
                        </div>
                        <div>
                          <Label className="text-xs">Cons</Label>
                          {form.watch(`options.${index}.cons`)?.map((_, ci) => (
                            <Input key={ci} placeholder="Con" {...form.register(`options.${index}.cons.${ci}`)} className="mt-1" />
                          ))}
                          <Button type="button" variant="outline" size="sm" className="mt-1" onClick={() => {
                            const cons = form.getValues(`options.${index}.cons`) || [""];
                            form.setValue(`options.${index}.cons`, [...cons, ""]);
                          }}>+ Con</Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  <Button type="button" variant="outline" onClick={addOption}>+ Add option</Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <Card>
                <CardHeader>
                  <CardTitle>Choice & context</CardTitle>
                  <CardDescription>Which option you chose, confidence, mood, follow-up</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Chosen option</Label>
                    <Select value={chosenOptionLabel} onValueChange={(v) => form.setValue("chosenOptionLabel", v)}>
                      <SelectTrigger><SelectValue placeholder="Select option" /></SelectTrigger>
                      <SelectContent>
                        {options.filter((o) => o.label?.trim()).map((o) => (
                          <SelectItem key={o.label} value={o.label}>{o.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.chosenOptionLabel && <p className="text-xs text-destructive">{form.formState.errors.chosenOptionLabel.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Confidence (1–10)</Label>
                    <div className="flex gap-2 items-center">
                      <input
                        type="range"
                        min={1}
                        max={10}
                        {...form.register("confidence", { valueAsNumber: true })}
                        className="flex-1"
                      />
                      <span className="w-8 text-sm">{form.watch("confidence")}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Mood</Label>
                    <Select value={form.watch("mood")} onValueChange={(v) => form.setValue("mood", v as DecisionInput["mood"])}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {moods.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Expected outcome (optional)</Label>
                    <Textarea {...form.register("expectedOutcome")} placeholder="What you expect to happen" rows={2} />
                  </div>
                  <div className="space-y-2">
                    <Label>Follow-up date</Label>
                    <Input type="date" {...form.register("followUpDate")} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <Card>
                <CardHeader>
                  <CardTitle>Review</CardTitle>
                  <CardDescription>Check and submit</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p><strong>Title:</strong> {form.getValues("title")}</p>
                  <p><strong>Category:</strong> {form.getValues("category")}</p>
                  <p><strong>Chosen:</strong> {form.getValues("chosenOptionLabel")}</p>
                  <p><strong>Confidence:</strong> {form.getValues("confidence")}/10 · <strong>Mood:</strong> {form.getValues("mood")}</p>
                  <p><strong>Follow-up:</strong> {form.getValues("followUpDate") ? new Date(form.getValues("followUpDate") as string).toLocaleDateString() : ""}</p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex justify-between mt-6">
          <Button type="button" variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
            Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={onSubmit}>Next</Button>
          ) : (
            <Button type="submit" disabled={createMutation.isPending}>{createMutation.isPending ? "Saving…" : "Create decision"}</Button>
          )}
        </div>
      </form>
    </div>
  );
}
