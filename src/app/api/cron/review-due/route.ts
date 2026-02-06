import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { Decision } from "@/models/Decision";

const CRON_SECRET = process.env.CRON_SECRET;

export async function POST(req: Request) {
  const auth = req.headers.get("authorization");
  if (CRON_SECRET && auth !== `Bearer ${CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await connectDb();
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  const result = await Decision.updateMany(
    { status: "OPEN", followUpDate: { $lte: today } },
    { $set: { status: "REVIEW_DUE" } }
  );
  return NextResponse.json({ updated: result.modifiedCount });
}

export async function GET(req: Request) {
  const auth = req.headers.get("authorization");
  if (CRON_SECRET && auth !== `Bearer ${CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await connectDb();
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  const result = await Decision.updateMany(
    { status: "OPEN", followUpDate: { $lte: today } },
    { $set: { status: "REVIEW_DUE" } }
  );
  return NextResponse.json({ updated: result.modifiedCount });
}
