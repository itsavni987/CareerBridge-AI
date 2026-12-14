import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/app/db";
import { users } from "@/app/db/schema";
import { createSession } from "@/lib/auth";

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(72),
  role: z.enum(["candidate", "recruiter"]).default("candidate"),
});

export async function POST(request: NextRequest) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid details" }, { status: 400 });
    }

    const { name, email, password, role } = parsed.data;
    const normalizedEmail = email.toLowerCase();
    const existing = await db.select({ id: users.id }).from(users)
      .where(eq(users.email, normalizedEmail)).limit(1);

    if (existing.length) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const [user] = await db.insert(users).values({
      name,
      email: normalizedEmail,
      passwordHash,
      role,
    }).returning({ id: users.id, name: users.name, email: users.email, role: users.role });

    await createSession({ id: user.id, email: user.email, role: user.role });
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("Registration failed:", error);
    return NextResponse.json({ error: "Could not create account. Please try again." }, { status: 500 });
  }
}
