import { NextRequest, NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { Decision } from "@/models/Decision";
import { getSession } from "@/lib/auth";

function round(n: number, digits = 2) {
  const p = Math.pow(10, digits);
  return Math.round(n * p) / p;
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDb();

  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const category = searchParams.get("category") || undefined;
  const mood = searchParams.get("mood") || undefined;

  const match: Record<string, any> = { userId: session.userId };

  if (from || to) {
    match.createdAt = {};
    if (from) match.createdAt.$gte = new Date(from);
    if (to) match.createdAt.$lte = new Date(to);
  }
  if (category) match.category = category;
  if (mood) match.mood = mood;

  const withReview = {
    ...match,
    "outcomeReview.outcomeScore": { $exists: true, $ne: null },
  };

  const [byMoodRaw, byCategoryRaw, confidenceOutcome, totalDecisions, reviewedCount, reviewDueCount] =
    await Promise.all([
      Decision.aggregate([
        { $match: withReview },
        {
          $group: {
            _id: "$mood",
            avgScore: { $avg: "$outcomeReview.outcomeScore" },
            count: { $sum: 1 },
            successCount: {
              $sum: { $cond: ["$outcomeReview.happenedAsExpected", 1, 0] },
            },
          },
        },
        {
          $project: {
            mood: "$_id",
            avgScore: 1,
            count: 1,
            successRate: {
              $cond: [
                { $eq: ["$count", 0] },
                0,
                { $multiply: [{ $divide: ["$successCount", "$count"] }, 100] },
              ],
            },
          },
        },
      ]),
      Decision.aggregate([
        { $match: withReview },
        {
          $group: {
            _id: "$category",
            avgScore: { $avg: "$outcomeReview.outcomeScore" },
            count: { $sum: 1 },
          },
        },
        { $project: { category: "$_id", avgScore: 1, count: 1 } },
      ]),
      Decision.aggregate([
        { $match: withReview },
        { $project: { confidence: 1, outcomeScore: "$outcomeReview.outcomeScore" } },
      ]),
      Decision.countDocuments(match),
      Decision.countDocuments({
        ...match,
        status: "CLOSED",
        "outcomeReview.outcomeScore": { $exists: true },
      }),
      Decision.countDocuments({ ...match, status: "REVIEW_DUE" }),
    ]);

  // ✅ round in JS (safe)
  const byMood = byMoodRaw.map((r: any) => ({
    mood: r.mood,
    avgScore: round(Number(r.avgScore ?? 0), 2),
    count: Number(r.count ?? 0),
    successRate: round(Number(r.successRate ?? 0), 1),
  }));

  const byCategory = byCategoryRaw.map((r: any) => ({
    category: r.category,
    avgScore: round(Number(r.avgScore ?? 0), 2),
    count: Number(r.count ?? 0),
  }));

  const patterns: { title: string; description: string }[] = [];

  const moodSuccess: Record<string, { avgScore: number; successRate: number; count: number }> = {};
  byMood.forEach((r) => {
    moodSuccess[r.mood] = { avgScore: r.avgScore, successRate: r.successRate, count: r.count };
  });

  const stressed = moodSuccess["Stressed"];
  if (stressed && moodSuccess["Calm"]) {
    const diff = moodSuccess["Calm"].avgScore - stressed.avgScore;
    if (diff > 0.5) {
      patterns.push({
        title: "Decisions made when Stressed score lower",
        description: `Decisions made when Stressed average ${stressed.avgScore.toFixed(
          1
        )} vs Calm ${moodSuccess["Calm"].avgScore.toFixed(
          1
        )}. Consider revisiting important choices when you feel calmer.`,
      });
    }
  }

  if (confidenceOutcome.length >= 5) {
    const highConf = confidenceOutcome.filter((c: any) => c.confidence >= 8);
    const lowConf = confidenceOutcome.filter((c: any) => c.confidence <= 4);

    const avgHigh = highConf.length
      ? highConf.reduce((s: number, c: any) => s + Number(c.outcomeScore ?? 0), 0) / highConf.length
      : 0;

    const avgLow = lowConf.length
      ? lowConf.reduce((s: number, c: any) => s + Number(c.outcomeScore ?? 0), 0) / lowConf.length
      : 0;

    if (avgHigh < avgLow + 0.5) {
      patterns.push({
        title: "High confidence doesn't always mean better outcomes",
        description:
          "Your high-confidence decisions (8–10) don't consistently outperform lower-confidence ones. Use this to calibrate how you interpret confidence.",
      });
    }
  }

  return NextResponse.json({
    successRateByMood: byMood,
    avgOutcomeByCategory: byCategory,
    confidenceVsOutcome: confidenceOutcome,
    totalDecisions,
    reviewedCount,
    reviewDueCount,
    patterns,
  });
}
