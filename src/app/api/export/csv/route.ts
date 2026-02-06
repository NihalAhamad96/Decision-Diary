import { NextRequest, NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { Decision } from "@/models/Decision";
import { getSession } from "@/lib/auth";

function escapeCsv(s: string): string {
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectDb();
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const filter: Record<string, unknown> = { userId: session.userId };
  if (from || to) {
    filter.createdAt = {};
    if (from) (filter.createdAt as Record<string, Date>).$gte = new Date(from);
    if (to) (filter.createdAt as Record<string, Date>).$lte = new Date(to);
  }
  const decisions = await Decision.find(filter).sort({ createdAt: -1 }).lean();
  const headers = [
    "id",
    "title",
    "description",
    "category",
    "chosenOption",
    "confidence",
    "mood",
    "contextTags",
    "expectedOutcome",
    "followUpDate",
    "status",
    "createdAt",
    "happenedAsExpected",
    "outcomeScore",
    "whatWorked",
    "whatDidNot",
    "lessons",
    "wouldYouRepeat",
    "reviewedAt",
  ];
  const rows = decisions.map((d) => {
    const doc = d as Record<string, unknown>;
    const or = (doc.outcomeReview as Record<string, unknown> | undefined) || {};
    return [
      (doc._id as { toString(): string }).toString(),
      doc.title,
      doc.description,
      doc.category,
      doc.chosenOptionLabel,
      doc.confidence,
      doc.mood,
      Array.isArray(doc.contextTags) ? (doc.contextTags as string[]).join("; ") : "",
      doc.expectedOutcome,
      doc.followUpDate instanceof Date ? doc.followUpDate.toISOString() : "",
      doc.status,
      doc.createdAt instanceof Date ? doc.createdAt.toISOString() : "",
      or.happenedAsExpected ?? "",
      or.outcomeScore ?? "",
      or.whatWorked ?? "",
      or.whatDidNot ?? "",
      or.lessons ?? "",
      or.wouldYouRepeat ?? "",
      or.reviewedAt instanceof Date ? or.reviewedAt.toISOString() : "",
    ].map(String).map(escapeCsv);
  });
  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=decisions.csv",
    },
  });
}
