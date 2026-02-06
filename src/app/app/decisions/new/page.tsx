"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  categories,
  moods,
  decisionSchema,
  type DecisionInput,
} from "@/lib/validations";
import { getDefaultFollowUpDate } from "@/lib/utils";

const STEPS = ["Basics", "Options", "Choice & context", "Review"];

const defaultOption = { label: "", pros: [""], cons: [""] };

// ✅ IMPORTANT: form schema that converts string date -> Date
const decisionFormSchema = decisionSchema.extend({
  followUpDate: z.coerce.date().optional(),
});

type FormDecision = z.infer<typeof decisionFormSchema>;

export default function NewDecisionPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(0);

  const defaultFollowUp = useMemo(() => getDefaultFollowUpDate(), []);

  const form = useForm<FormDecision>({
    resolver: zodResolver(decisionFormSchema),
    mode: "onSubmit",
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
      followUpDate: defaultFollowUp, // Date (not string)
      status: "OPEN",
    },
  });

  const {
    watch,
    getValues,
    setValue,
    trigger,
    handleSubmit,
    formState: { errors },
  } = form;

  const options = watch("options") ?? [defaultOption];
  const chosen = watch("chosenOptionLabel");

  const createMutation = useMutation({
    mutationFn: async (payload: DecisionInput) => {
      const res = await fetch("/api/decisions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || "Failed to create decision");
      return json;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["decisions"] });
      queryClient.invalidateQueries({ queryKey: ["insights"] });
      router.push(`/app/decisions/${data.decision._id}`);
    },
  });

  const addOption = () => {
    setValue("options", [...options, { label: "", pros: [""], cons: [""] }], {
      shouldDirty: true,
    });
  };

  const removeOption = (index: number) => {
    const next = options.filter((_, i) => i !== index);
    setValue("options", next.length ? next : [defaultOption], {
      shouldDirty: true,
    });

    const currentChosen = getValues("chosenOptionLabel");
    if (currentChosen && !next.some((o) => o.label === currentChosen)) {
      setValue("chosenOptionLabel", "", { shouldDirty: true });
    }
  };

  const addPro = (i: number) => {
    const pros = getValues(`options.${i}.pros`) ?? [""];
    setValue(`options.${i}.pros`, [...pros, ""], { shouldDirty: true });
  };

  const addCon = (i: number) => {
    const cons = getValues(`options.${i}.cons`) ?? [""];
    setValue(`options.${i}.cons`, [...cons, ""], { shouldDirty: true });
  };

  async function handleNext() {
    // validate step-by-step
    if (step === 0) {
      const ok = await trigger(["title", "category"], { shouldFocus: true });
      if (!ok) return;
    }

    if (step === 1) {
      const hasOption = options.some((o) => (o.label ?? "").trim().length > 0);
      if (!hasOption) {
        form.setError("options", {
          type: "manual",
          message: "Add at least one option with a label.",
        });
        return;
      }
    }

    if (step === 2) {
      const ok = await trigger(
        ["chosenOptionLabel", "confidence", "mood", "followUpDate"],
        { shouldFocus: true }
      );
      if (!ok) return;

      // chosen must match an option
      const labels = options.map((o) => (o.label ?? "").trim()).filter(Boolean);
      if (!labels.includes((getValues("chosenOptionLabel") ?? "").trim())) {
        form.setError("chosenOptionLabel", {
          type: "manual",
          message: "Please select a valid chosen option.",
        });
        return;
      }
    }

    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  }

  function handleBack() {
    setStep((s) => Math.max(0, s - 1));
  }

  // ✅ THIS is where Create decision works: form submit -> mutation
  const onCreate = handleSubmit((data) => {
    const payload: DecisionInput = {
      ...data,
      followUpDate: data.followUpDate ?? getDefaultFollowUpDate(),
      options: (data.options ?? [])
        .map((o) => ({
          label: (o.label ?? "").trim(),
          pros: (o.pros ?? []).map((p) => p.trim()).filter(Boolean),
          cons: (o.cons ?? []).map((c) => c.trim()).filter(Boolean),
        }))
        .filter((o) => o.label.length > 0),
      contextTags: Array.isArray(data.contextTags) ? data.contextTags : [],
    };

    createMutation.mutate(payload);
  });

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">New decision</h1>
        <p className="text-muted-foreground">
          Capture your decision step by step
        </p>
      </div>

      {/* progress */}
      <div className="flex gap-2">
        {STEPS.map((_, i) => (
          <div
            key={i}
            className={`h-2 flex-1 rounded-full transition-colors ${
              i <= step ? "bg-primary" : "bg-muted"
            }`}
          />
        ))}
      </div>

      {/* ✅ IMPORTANT: The form MUST submit on last step */}
      <form onSubmit={onCreate}>
        <AnimatePresence mode="wait">
          {/* STEP 0 */}
          {step === 0 && (
            <motion.div
              key="s0"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              className="space-y-4"
            >
              <Card>
                <CardHeader>
                  <CardTitle>Basics</CardTitle>
                  <CardDescription>Title, category, description</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input {...form.register("title")} />
                    {errors.title && (
                      <p className="text-xs text-destructive">
                        {String(errors.title.message)}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select
                      value={watch("category")}
                      onValueChange={(v) =>
                        setValue("category", v as any, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((c) => (
                          <SelectItem key={c} value={c}>
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Description (optional)</Label>
                    <Textarea {...form.register("description")} rows={3} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <motion.div
              key="s1"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              className="space-y-4"
            >
              <Card>
                <CardHeader>
                  <CardTitle>Options</CardTitle>
                  <CardDescription>Add options with pros & cons</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {errors.options?.message && (
                    <p className="text-sm text-destructive bg-destructive/10 rounded-md p-2">
                      {String(errors.options.message)}
                    </p>
                  )}

                  {options.map((_, i) => (
                    <div key={i} className="border rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <Label>Option {i + 1}</Label>
                        {options.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeOption(i)}
                          >
                            Remove
                          </Button>
                        )}
                      </div>

                      <Input
                        placeholder="Option label"
                        {...form.register(`options.${i}.label` as const)}
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs">Pros</Label>
                          {(watch(`options.${i}.pros`) ?? [""]).map((_, pi) => (
                            <Input
                              key={pi}
                              className="mt-1"
                              placeholder="Pro"
                              {...form.register(
                                `options.${i}.pros.${pi}` as const
                              )}
                            />
                          ))}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="mt-2"
                            onClick={() => addPro(i)}
                          >
                            + Pro
                          </Button>
                        </div>

                        <div>
                          <Label className="text-xs">Cons</Label>
                          {(watch(`options.${i}.cons`) ?? [""]).map((_, ci) => (
                            <Input
                              key={ci}
                              className="mt-1"
                              placeholder="Con"
                              {...form.register(
                                `options.${i}.cons.${ci}` as const
                              )}
                            />
                          ))}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="mt-2"
                            onClick={() => addCon(i)}
                          >
                            + Con
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}

                  <Button type="button" variant="outline" onClick={addOption}>
                    + Add option
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <motion.div
              key="s2"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              className="space-y-4"
            >
              <Card>
                <CardHeader>
                  <CardTitle>Choice & context</CardTitle>
                  <CardDescription>Pick chosen option, mood, follow-up</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Chosen option</Label>
                    <Select
                      value={chosen}
                      onValueChange={(v) =>
                        setValue("chosenOptionLabel", v, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select option" />
                      </SelectTrigger>
                      <SelectContent>
                        {options
                          .map((o) => (o.label ?? "").trim())
                          .filter(Boolean)
                          .map((label) => (
                            <SelectItem key={label} value={label}>
                              {label}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    {errors.chosenOptionLabel && (
                      <p className="text-xs text-destructive">
                        {String(errors.chosenOptionLabel.message)}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Confidence (1–10)</Label>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={1}
                        max={10}
                        {...form.register("confidence", { valueAsNumber: true })}
                        className="flex-1"
                      />
                      <span className="w-10 text-sm text-muted-foreground">
                        {watch("confidence")}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Mood</Label>
                    <Select
                      value={watch("mood")}
                      onValueChange={(v) =>
                        setValue("mood", v as any, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {moods.map((m) => (
                          <SelectItem key={m} value={m}>
                            {m}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Expected outcome (optional)</Label>
                    <Textarea {...form.register("expectedOutcome")} rows={2} />
                  </div>

                  <div className="space-y-2">
                    <Label>Follow-up date</Label>
                    {/* IMPORTANT: input date returns string, schema converts to Date */}
                    <Input
                      type="date"
                      value={
                        (watch("followUpDate") instanceof Date
                          ? (watch("followUpDate") as Date).toISOString().slice(0, 10)
                          : new Date(watch("followUpDate") as any).toISOString().slice(0, 10)) as string
                      }
                      onChange={(e) =>
                        setValue("followUpDate", new Date(e.target.value) as any, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                    />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <motion.div
              key="s3"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              className="space-y-4"
            >
              <Card>
                <CardHeader>
                  <CardTitle>Review</CardTitle>
                  <CardDescription>Confirm and create</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p>
                    <strong>Title:</strong> {getValues("title")}
                  </p>
                  <p>
                    <strong>Chosen:</strong> {getValues("chosenOptionLabel")}
                  </p>

                  {createMutation.isError && (
                    <p className="text-sm text-destructive bg-destructive/10 rounded-md p-2">
                      {(createMutation.error as Error)?.message ||
                        "Failed to create decision"}
                    </p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* footer buttons */}
        <div className="flex justify-between mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={handleBack}
            disabled={step === 0}
          >
            Back
          </Button>

          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={handleNext}>
              Next
            </Button>
          ) : (
            // ✅ THIS MUST BE submit
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Saving…" : "Create decision"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
