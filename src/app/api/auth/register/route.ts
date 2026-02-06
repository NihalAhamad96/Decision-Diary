import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDb } from "@/lib/db";
import { User } from "@/models/User";
import { registerSchema } from "@/lib/validations";
import { createAccessToken, createRefreshToken, setAuthCookies } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const { email, password, name } = parsed.data;
    await connectDb();
    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 400 });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ email, passwordHash, name: name || "" });
    const access = await createAccessToken({ userId: user._id.toString(), email: user.email });
    const refresh = await createRefreshToken({ userId: user._id.toString(), email: user.email });
    await setAuthCookies(access, refresh);
    return NextResponse.json({
      user: { id: user._id.toString(), email: user.email, name: user.name },
    });
  } catch (e) {
    console.error(e);
    const message = e instanceof Error ? e.message : "Registration failed";
    const isDbError = message.includes("Mongo") || message.includes("connect") || message.includes("ECONNREFUSED");
    const userMessage = isDbError
      ? "Database connection failed. Check that MONGODB_URI in .env is correct and MongoDB is running."
      : message;
    return NextResponse.json({ error: userMessage }, { status: 500 });
  }
}
