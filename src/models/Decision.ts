import mongoose from "mongoose";

const optionSchema = new mongoose.Schema({
  label: { type: String, required: true },
  pros: [{ type: String }],
  cons: [{ type: String }],
});

const outcomeReviewSchema = new mongoose.Schema({
  happenedAsExpected: { type: Boolean, required: true },
  outcomeScore: { type: Number, required: true, min: 1, max: 10 },
  whatWorked: { type: String, default: "" },
  whatDidNot: { type: String, default: "" },
  lessons: { type: String, default: "" },
  wouldYouRepeat: { type: Boolean, required: true },
  reviewedAt: { type: Date, default: Date.now },
});

const decisionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    category: {
      type: String,
      enum: ["Career", "Money", "Health", "Relationships", "Learning", "Other"],
      required: true,
      index: true,
    },
    options: [optionSchema],
    chosenOptionLabel: { type: String, required: true },
    confidence: { type: Number, required: true, min: 1, max: 10 },
    mood: {
      type: String,
      enum: ["Calm", "Stressed", "Excited", "Sad", "Neutral"],
      required: true,
      index: true,
    },
    contextTags: [{ type: String }],
    expectedOutcome: { type: String, default: "" },
    followUpDate: { type: Date, required: true, index: true },
    status: {
      type: String,
      enum: ["OPEN", "REVIEW_DUE", "CLOSED"],
      default: "OPEN",
      index: true,
    },
    outcomeReview: outcomeReviewSchema,
  },
  { timestamps: true }
);

decisionSchema.index({ userId: 1, createdAt: -1 });
decisionSchema.index({ userId: 1, followUpDate: 1 });
decisionSchema.index({ userId: 1, category: 1, mood: 1 });

export const Decision = mongoose.models.Decision || mongoose.model("Decision", decisionSchema);
