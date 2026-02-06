import { NextRequest, NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { Decision } from "@/models/Decision";
import { getSession } from "@/lib/auth";
import { decisionSchema } from "@/lib/validations";
import { getDefaultFollowUpDate } from "@/lib/utils";

// ✅ escape regex to avoid crashes when user types symbols like "(" "[" "\"
function escapeRegex(input: string) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function markReviewDue(userId: string) {
  const today = new Date();
  today.setHours(23, 59, 59, 999);

  // ✅ only update what truly needs update
  await Decision.updateMany(
    { userId, status: "OPEN", followUpDate: { $lte: today } },
    { $set: { status: "REVIEW_DUE" } }
  );
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDb();

  // ✅ keep, but now at least DB is connected first
  await markReviewDue(session.userId);

  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || undefined;
  const mood = searchParams.get("mood") || undefined;
  const status = searchParams.get("status") || undefined;
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const qRaw = searchParams.get("q") || "";
  const q = qRaw.trim();
  const sort = searchParams.get("sort") || "createdAt";
  const order: 1 | -1 = searchParams.get("order") === "asc" ? 1 : -1;

  const filter: Record<string, any> = { userId: session.userId };

  if (category) filter.category = category;
  if (mood) filter.mood = mood;
  if (status) filter.status = status;

  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(to);
  }

  if (q) {
    const safe = escapeRegex(q);
    const re = new RegExp(safe, "i");
    filter.$or = [{ title: re }, { description: re }, { expectedOutcome: re }];
  }

  const sortObj: Record<string, 1 | -1> = { [sort]: order };

  const decisions = await Decision.find(filter).sort(sortObj).lean();

  const list = decisions.map((d: any) => ({
    ...d,
    _id: d._id?.toString(),
    userId: d.userId?.toString(),
    createdAt: d.createdAt instanceof Date ? d.createdAt.toISOString() : d.createdAt,
    updatedAt: d.updatedAt instanceof Date ? d.updatedAt.toISOString() : d.updatedAt,
    followUpDate: d.followUpDate instanceof Date ? d.followUpDate.toISOString() : d.followUpDate,
    outcomeReview: d.outcomeReview
      ? {
          ...d.outcomeReview,
          reviewedAt:
            d.outcomeReview.reviewedAt instanceof Date
              ? d.outcomeReview.reviewedAt.toISOString()
              : d.outcomeReview.reviewedAt,
        }
      : undefined,
  }));

  return NextResponse.json({ decisions: list });
}

export async function POST(req: NextRequest) {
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

    const doc: any = decision.toObject();

    return NextResponse.json({
      decision: {
        ...doc,
        _id: doc._id?.toString(),
        userId: doc.userId?.toString(),
        createdAt: doc.createdAt?.toISOString?.() ?? doc.createdAt,
        updatedAt: doc.updatedAt?.toISOString?.() ?? doc.updatedAt,
        followUpDate: doc.followUpDate?.toISOString?.() ?? doc.followUpDate,
      },
    });
  } catch (e) {
    console.error("POST /decisions error:", e);
    return NextResponse.json({ error: "Failed to create decision" }, { status: 500 });
  }
}
