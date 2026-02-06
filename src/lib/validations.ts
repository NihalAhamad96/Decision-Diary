import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const categories = ["Career", "Money", "Health", "Relationships", "Learning", "Other"] as const;
export const moods = ["Calm", "Stressed", "Excited", "Sad", "Neutral"] as const;

export const optionSchema = z.object({
  label: z.string().min(1),
  pros: z.array(z.string()),
  cons: z.array(z.string()),
});

export const decisionSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  category: z.enum(categories),
  options: z.array(optionSchema).min(1),
  chosenOptionLabel: z.string().min(1),
  confidence: z.number().min(1).max(10),
  mood: z.enum(moods),
  contextTags: z.array(z.string()).optional(),
  expectedOutcome: z.string().optional(),
  followUpDate: z.coerce.date(),
  status: z.enum(["OPEN", "REVIEW_DUE", "CLOSED"]).optional(),
});

export const outcomeReviewSchema = z.object({
  happenedAsExpected: z.boolean(),
  outcomeScore: z.number().min(1).max(10),
  whatWorked: z.string().optional(),
  whatDidNot: z.string().optional(),
  lessons: z.string().optional(),
  wouldYouRepeat: z.boolean(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type DecisionInput = z.infer<typeof decisionSchema>;
export type OutcomeReviewInput = z.infer<typeof outcomeReviewSchema>;
