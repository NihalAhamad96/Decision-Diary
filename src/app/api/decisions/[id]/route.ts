import { NextRequest, NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { Decision } from "@/models/Decision";
import { getSession } from "@/lib/auth";
import { decisionSchema } from "@/lib/validations";
import mongoose from "mongoose";

function toJson(
  d: {
    _id: unknown;
    userId?: unknown;
    createdAt?: Date;
    updatedAt?: Date;
    followUpDate?: Date;
    outcomeReview?: { reviewedAt?: Date };
  } & Record<string, unknown>
) {
  const doc = d as Record<string, unknown>;
  return {
    ...doc,
    _id: (doc._id as { toString(): string }).toString(),
    userId:
      doc.userId &&
      typeof doc.userId === "object" &&
      "toString" in doc.userId
        ? (doc.userId as { toString(): string }).toString()
        : doc.userId,
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : doc.createdAt,
    updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : doc.updatedAt,
    followUpDate: doc.followUpDate instanceof Date ? doc.followUpDate.toISOString() : doc.followUpDate,
    outcomeReview: doc.outcomeReview
      ? {
          ...(doc.outcomeReview as Record<string, unknown>),
          reviewedAt:
            doc.outcomeReview &&
            typeof doc.outcomeReview === "object" &&
            "reviewedAt" in doc.outcomeReview &&
            doc.outcomeReview.reviewedAt instanceof Date
              ? doc.outcomeReview.reviewedAt.toISOString()
              : (doc.outcomeReview as Record<string, unknown>)?.reviewedAt,
        }
      : undefined,
  };
}

function invalidId(id: string) {
  return !mongoose.Types.ObjectId.isValid(id);
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = params;
  if (invalidId(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  await connectDb();
  const decision = await Decision.findOne({ _id: id, userId: session.userId }).lean();
  if (!decision) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ decision: toJson(decision as any) });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = params;
  if (invalidId(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  try {
    const body = await req.json();
    const parsed = decisionSchema.partial().safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
    }

    await connectDb();
    const decision = await Decision.findOneAndUpdate(
      { _id: id, userId: session.userId },
      { $set: parsed.data },
      { new: true }
    ).lean();

    if (!decision) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json({ decision: toJson(decision as any) });
  } catch (e) {
    console.error("PUT /decisions/:id error:", e);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = params;
  if (invalidId(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  await connectDb();
  const result = await Decision.deleteOne({ _id: id, userId: session.userId });

  if (result.deletedCount === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ ok: true });
}
