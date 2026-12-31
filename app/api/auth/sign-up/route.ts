import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import {NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const signUpSchema = z
  .object({
    email: z.string().email(),
    password: z.string().min(1),
    name: z.string().min(1),
    role: z.enum(["STUDENT", "INSTRUCTOR"]).optional(),
  })
  .strict();

export async function POST(req: NextRequest) {
  try {
    const parsed = signUpSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid sign-up payload" },
        { status: 400 }
      );
    }
    const { email, password, name, role } = parsed.data;

    // Create user with better-auth
    const result = await auth.api.signUpEmail({
      body: {
        email,
        password,
        name,
      },
    });

    if (!result || !result.user) {
      return NextResponse.json(
        { error: "Failed to create account" },
        { status: 500 }
      );
    }

    // Update role and isApproved
    const userRole = role || "STUDENT";
    const isApproved = userRole === "STUDENT"; // Auto-approve students

    await prisma.user.update({
      where: { id: result.user.id },
      data: {
        role: userRole,
        isApproved,
      },
    });

    return NextResponse.json({ success: true, user: result.user });
  } catch (error: unknown) {
    console.error("Sign up error:", error);
    const message = error instanceof Error ? error.message : "Failed to create account";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
