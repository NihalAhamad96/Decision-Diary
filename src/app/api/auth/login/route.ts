import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDb } from "@/lib/db";
import { User } from "@/models/User";
import { loginSchema } from "@/lib/validations";
import { createAccessToken, createRefreshToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

type Role = "admin" | "user";

type UserDoc = {
  _id: { toString(): string };
  email: string;
  name?: string;
  passwordHash: string; // ✅ enforce correct field
};

function getRole(email: string): Role {
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  return admins.includes(email.toLowerCase()) ? "admin" : "user";
}

function jsonError(message: unknown, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(req: Request) {
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return jsonError("Invalid JSON body", 400);
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.flatten().fieldErrors, 400);
    }

    const email = parsed.data.email.trim().toLowerCase();
    const password = parsed.data.password;

    await connectDb();

    // ✅ lean() is fine if we type it properly
    const user = (await User.findOne({ email }).lean()) as UserDoc | null;
    if (!user) return jsonError("Invalid email or password", 401);

    if (!user.passwordHash) {
      // do NOT leak DB info
      return jsonError("Invalid email or password", 401);
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return jsonError("Invalid email or password", 401);

    const role = getRole(user.email);

    const access = await createAccessToken({
      userId: user._id.toString(),
      email: user.email,
      role,
    });

    const refresh = await createRefreshToken({
      userId: user._id.toString(),
      email: user.email,
      role,
    });

    const res = NextResponse.json({
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name ?? "",
        role,
      },
    });

    // ✅ IMPORTANT: cookie names must match what getSession() reads
    res.cookies.set("access_token", access, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 15, // 15 minutes
    });

    res.cookies.set("refresh_token", refresh, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return res;
  } catch (e) {
    console.error("LOGIN_ERROR:", e);
    return jsonError("Login failed", 500);
  }
}
