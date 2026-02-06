// scripts/seed.ts
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI = process.env.MONGODB_URI?.trim();

function maskMongoUri(uri: string) {
  // masks password: mongodb+srv://user:pass@host -> mongodb+srv://user:***@host
  return uri.replace(/(mongodb(?:\+srv)?:\/\/[^:]+:)([^@]+)(@)/, "$1***$3");
}

if (!MONGODB_URI) {
  console.error("❌ Missing MONGODB_URI in .env");
  console.error('Add this to .env:\nMONGODB_URI="mongodb+srv://user:pass@cluster/dbname?retryWrites=true&w=majority"');
  process.exit(1);
}

if (MONGODB_URI.includes("YOUR_CLUSTER") || MONGODB_URI.includes("<password>") || MONGODB_URI.includes("<username>")) {
  console.error("❌ MONGODB_URI looks like a placeholder. Please paste the real value in .env");
  process.exit(1);
}

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    name: { type: String, default: "" },
  },
  { timestamps: true }
);

const optionSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    pros: { type: [String], default: [] },
    cons: { type: [String], default: [] },
  },
  { _id: false }
);

const outcomeReviewSchema = new mongoose.Schema(
  {
    happenedAsExpected: Boolean,
    outcomeScore: Number,
    whatWorked: String,
    whatDidNot: String,
    lessons: String,
    wouldYouRepeat: Boolean,
    reviewedAt: Date,
  },
  { _id: false }
);

const decisionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    category: {
      type: String,
      enum: ["Career", "Money", "Health", "Relationships", "Learning", "Other"],
      required: true,
    },
    options: { type: [optionSchema], default: [] },
    chosenOptionLabel: { type: String, default: "" },
    confidence: { type: Number, min: 1, max: 10, default: 5 },
    mood: {
      type: String,
      enum: ["Calm", "Stressed", "Excited", "Sad", "Neutral"],
      required: true,
    },
    contextTags: { type: [String], default: [] },
    expectedOutcome: { type: String, default: "" },
    followUpDate: { type: Date, required: true, index: true },
    status: { type: String, enum: ["OPEN", "REVIEW_DUE", "CLOSED"], default: "OPEN" },
    outcomeReview: outcomeReviewSchema,
  },
  { timestamps: true }
);

// Prevent model overwrite error when running multiple times
const User = mongoose.models.User || mongoose.model("User", userSchema);
const Decision = mongoose.models.Decision || mongoose.model("Decision", decisionSchema);

const categories = ["Career", "Money", "Health", "Relationships", "Learning", "Other"] as const;
const moods = ["Calm", "Stressed", "Excited", "Sad", "Neutral"] as const;

function random<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function daysAhead(d: number): Date {
  const x = new Date();
  x.setDate(x.getDate() + d);
  return x;
}

async function seed() {
  console.log("🔌 Connecting to:", maskMongoUri(MONGODB_URI));

  // Extra safety: make sure we connect to the DB in your URI
  await mongoose.connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 15000,
  });

  console.log("✅ Connected. DB:", mongoose.connection.name);

  // Ensure indexes exist (safe)
  await User.init();
  await Decision.init();

  const existing = await User.findOne({ email: "demo@thinktrace.app" }).lean();
  let userId: mongoose.Types.ObjectId;

  if (existing?._id) {
    userId = new mongoose.Types.ObjectId(existing._id);
    console.log("👤 Using existing demo user");
  } else {
    const hash = await bcrypt.hash("demo1234", 12);
    const user = await User.create({
      email: "demo@thinktrace.app",
      passwordHash: hash,
      name: "Demo User",
    });
    userId = user._id;
    console.log("👤 Created demo user: demo@thinktrace.app / demo1234");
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
    console.log("ℹ️ Already have 30+ decisions. Skipping.");
    return;
  }

  const toCreate = 30 - existingDecisions;

  const docs = Array.from({ length: toCreate }).map((_, i) => {
    const baseTitle = titles[i % titles.length];
    const title = i >= titles.length ? `${baseTitle} (${i})` : baseTitle;

    const opts = [
      { label: "Option A", pros: ["Pro 1"], cons: ["Con 1"] },
      { label: "Option B", pros: ["Pro 1", "Pro 2"], cons: ["Con 1"] },
    ];

    const followUp = daysAhead(Math.floor(Math.random() * 14) - 5);
    const isDue = followUp <= new Date();
    const hasReview = Math.random() > 0.5 && isDue;

    return {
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
      status: hasReview ? "CLOSED" : isDue ? "REVIEW_DUE" : "OPEN",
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
    };
  });

  // Faster than creating one by one
  await Decision.insertMany(docs);

  console.log(`✅ Created ${toCreate} sample decisions.`);
}

seed()
  .catch((e) => {
    console.error("SEED_ERROR:", e?.message || e);
    // If you still see "bad auth", it is definitely URI/user/password or encoding.
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect().catch(() => {});
  });
