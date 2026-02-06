import { NextRequest, NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { Decision } from "@/models/Decision";
import { getSession } from "@/lib/auth";
import { decisionSchema } from "@/lib/validations";
import { getDefaultFollowUpDate } from "@/lib/utils";

async function markReviewDue(userId: string) {
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  await Decision.updateMany(
    { userId, status: "OPEN", followUpDate: { $lte: today } },
    { $set: { status: "REVIEW_DUE" } }
  );
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectDb();
  await markReviewDue(session.userId);
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || undefined;
  const mood = searchParams.get("mood") || undefined;
  const status = searchParams.get("status") || undefined;
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const q = searchParams.get("q") || "";
  const sort = searchParams.get("sort") || "createdAt";
  const order = searchParams.get("order") === "asc" ? 1 : -1;

  const filter: Record<string, unknown> = { userId: session.userId };
  if (category) filter.category = category;
  if (mood) filter.mood = mood;
  if (status) filter.status = status;
  if (from || to) {
    filter.createdAt = {};
    if (from) (filter.createdAt as Record<string, Date>).$gte = new Date(from);
    if (to) (filter.createdAt as Record<string, Date>).$lte = new Date(to);
  }
  if (q.trim()) {
    filter.$or = [
      { title: new RegExp(q.trim(), "i") },
      { description: new RegExp(q.trim(), "i") },
      { expectedOutcome: new RegExp(q.trim(), "i") },
    ];
  }

  const sortObj: Record<string, 1 | -1> = { [sort]: order };
  const decisions = await Decision.find(filter).sort(sortObj).lean();
  const list = decisions.map((d) => {
    const doc = d as { _id: { toString(): string }; userId?: { toString(): string }; createdAt?: Date; updatedAt?: Date; followUpDate?: Date; outcomeReview?: { reviewedAt?: Date } & Record<string, unknown> };
    return {
      ...doc,
      _id: doc._id.toString(),
      userId: doc.userId?.toString(),
      createdAt: doc.createdAt?.toISOString(),
      updatedAt: doc.updatedAt?.toISOString(),
      followUpDate: doc.followUpDate?.toISOString(),
      outcomeReview: doc.outcomeReview
        ? { ...doc.outcomeReview, reviewedAt: doc.outcomeReview.reviewedAt?.toISOString() }
        : undefined,
    };
  });
  return NextResponse.json({ decisions: list });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const parsed = decisionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const data = parsed.data;
    const followUpDate = data.followUpDate || getDefaultFollowUpDate();
    await connectDb();
    const decision = await Decision.create({
      userId: session.userId,
      title: data.title,
      description: data.description ?? "",
      category: data.category,
      options: data.options,
      chosenOptionLabel: data.chosenOptionLabel,
      confidence: data.confidence,
      mood: data.mood,
      contextTags: data.contextTags ?? [],
      expectedOutcome: data.expectedOutcome ?? "",
      followUpDate,
      status: data.status ?? "OPEN",
    });
    const doc = decision.toObject();
    return NextResponse.json({
      decision: {
        ...doc,
        _id: doc._id.toString(),
        userId: doc.userId?.toString(),
        createdAt: doc.createdAt?.toISOString(),
        updatedAt: doc.updatedAt?.toISOString(),
        followUpDate: doc.followUpDate?.toISOString(),
      },
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create decision" }, { status: 500 });
  }
}
