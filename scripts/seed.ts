import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/decision-diary";

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  name: { type: String, default: "" },
}, { timestamps: true });

const optionSchema = new mongoose.Schema({
  label: { type: String, required: true },
  pros: [String],
  cons: [String],
});

const outcomeReviewSchema = new mongoose.Schema({
  happenedAsExpected: Boolean,
  outcomeScore: Number,
  whatWorked: String,
  whatDidNot: String,
  lessons: String,
  wouldYouRepeat: Boolean,
  reviewedAt: Date,
});

const decisionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: String,
  description: String,
  category: { type: String, enum: ["Career", "Money", "Health", "Relationships", "Learning", "Other"] },
  options: [optionSchema],
  chosenOptionLabel: String,
  confidence: Number,
  mood: { type: String, enum: ["Calm", "Stressed", "Excited", "Sad", "Neutral"] },
  contextTags: [String],
  expectedOutcome: String,
  followUpDate: Date,
  status: { type: String, enum: ["OPEN", "REVIEW_DUE", "CLOSED"], default: "OPEN" },
  outcomeReview: outcomeReviewSchema,
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model("User", userSchema);
const Decision = mongoose.models.Decision || mongoose.model("Decision", decisionSchema);

const categories = ["Career", "Money", "Health", "Relationships", "Learning", "Other"] as const;
const moods = ["Calm", "Stressed", "Excited", "Sad", "Neutral"] as const;

function random<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function daysAgo(d: number): Date {
  const x = new Date();
  x.setDate(x.getDate() - d);
  return x;
}

function daysAhead(d: number): Date {
  const x = new Date();
  x.setDate(x.getDate() + d);
  return x;
}

async function seed() {
  await mongoose.connect(MONGODB_URI!);
  const existing = await User.findOne({ email: "demo@thinktrace.app" });
  let userId: mongoose.Types.ObjectId;
  if (existing) {
    userId = existing._id;
    console.log("Using existing demo user");
  } else {
    const hash = await bcrypt.hash("demo1234", 12);
    const user = await User.create({ email: "demo@thinktrace.app", passwordHash: hash, name: "Demo User" });
    userId = user._id;
    console.log("Created demo user: demo@thinktrace.app / demo1234");
  }

  const titles = [
    "Accept new job offer",
    "Move to a new city",
    "Start side project",
    "Invest in stocks",
    "Join gym",
    "Take online course",
    "End relationship",
    "Buy a car",
    "Switch career path",
    "Travel solo",
    "Adopt a pet",
    "Rent vs buy apartment",
    "Go freelance",
    "Cut contact with someone",
    "Start therapy",
    "Change diet",
    "Buy new laptop",
    "Propose to partner",
    "Quit social media",
    "Learn new language",
    "Renegotiate salary",
    "Start meditation",
    "Sell old belongings",
    "Join community group",
    "Hire a coach",
    "Take a sabbatical",
    "Move in with partner",
    "Start a blog",
    "Get a side hustle",
    "Reduce work hours",
  ];

  const existingDecisions = await Decision.countDocuments({ userId });
  if (existingDecisions >= 30) {
    console.log("Already have 30+ decisions, skipping seed.");
    process.exit(0);
  }

  const toCreate = 30 - existingDecisions;
  for (let i = 0; i < toCreate; i++) {
    const title = titles[i % titles.length] + (i > titles.length ? ` (${i})` : "");
    const opts = [
      { label: "Option A", pros: ["Pro 1"], cons: ["Con 1"] },
      { label: "Option B", pros: ["Pro 1", "Pro 2"], cons: ["Con 1"] },
    ];
    const created = daysAgo(Math.floor(Math.random() * 60));
    const followUp = daysAhead(Math.floor(Math.random() * 14) - 5);
    const hasReview = Math.random() > 0.5 && followUp < new Date();
    await Decision.create({
      userId,
      title,
      description: "Sample decision for demo.",
      category: random(categories),
      options: opts,
      chosenOptionLabel: opts[0].label,
      confidence: Math.floor(Math.random() * 5) + 5,
      mood: random(moods),
      contextTags: ["demo"],
      expectedOutcome: "Positive outcome.",
      followUpDate: followUp,
      status: hasReview ? "CLOSED" : followUp <= new Date() ? "REVIEW_DUE" : "OPEN",
      ...(hasReview && {
        outcomeReview: {
          happenedAsExpected: Math.random() > 0.3,
          outcomeScore: Math.floor(Math.random() * 4) + 6,
          whatWorked: "Good execution.",
          whatDidNot: "",
          lessons: "Plan ahead.",
          wouldYouRepeat: Math.random() > 0.3,
          reviewedAt: new Date(),
        },
      }),
    });
  }
  console.log(`Created ${toCreate} sample decisions.`);
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
