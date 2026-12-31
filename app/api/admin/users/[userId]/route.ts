import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-utils";
import { NextResponse } from "next/server";
import { z } from "zod";

const updateUserSchema = z
  .object({
    role: z.enum(["ADMIN", "INSTRUCTOR", "STUDENT"]).optional(),
    isApproved: z.boolean().optional(),
  })
  .strict()
  .refine((value) => value.role !== undefined || value.isApproved !== undefined, {
    message: "At least one field is required",
  });

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    await requireAdmin();
    const { userId } = await params;
    const parsed = updateUserSchema.safeParse(await req.json());

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: parsed.data,
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error("[USER_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    await requireAdmin();
    const { userId } = await params;

    await prisma.user.delete({
      where: { id: userId },
    });

    return new NextResponse(null, { status: 200 });
  } catch (error) {
    console.error("[USER_DELETE]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
