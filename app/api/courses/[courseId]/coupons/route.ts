import { prisma } from "@/lib/db";
import { requireInstructor } from "@/lib/auth-utils";
import { NextResponse } from "next/server";
import { assertApprovedInstructorCourseOwner } from "@/lib/lms-access";
import { z } from "zod";

const couponSchema = z
  .object({
    code: z.string().trim().min(1),
    discount: z.number().positive(),
    type: z.enum(["PERCENTAGE", "FIXED"]),
    expiresAt: z.string().datetime().optional().nullable(),
    maxUses: z.number().int().positive().optional().nullable(),
  })
  .strict()
  .refine((value) => value.type !== "PERCENTAGE" || value.discount <= 100, {
    message: "Percentage discount cannot exceed 100",
  });

// Get coupons for a course
export async function GET(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const user = await requireInstructor();
    const { courseId } = await params;
    if (!user.isApproved && user.role !== "ADMIN") {
      return new NextResponse("Account pending approval", { status: 403 });
    }

    const course = await assertApprovedInstructorCourseOwner(courseId, user);

    if (!course) {
      return new NextResponse("Not found", { status: 404 });
    }

    const coupons = await prisma.coupon.findMany({
      where: {
        courseId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(coupons);
  } catch (error) {
    console.log("[COUPONS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// Create a coupon
export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const user = await requireInstructor();
    const { courseId } = await params;
    if (!user.isApproved && user.role !== "ADMIN") {
      return new NextResponse("Account pending approval", { status: 403 });
    }

    const parsed = couponSchema.safeParse(await req.json());

    if (!parsed.success) {
      return new NextResponse("Invalid request body", { status: 400 });
    }

    const course = await assertApprovedInstructorCourseOwner(courseId, user);

    if (!course) {
      return new NextResponse("Not found", { status: 404 });
    }

    const coupon = await prisma.coupon.create({
      data: {
        code: parsed.data.code.toUpperCase(),
        discount: parsed.data.discount,
        type: parsed.data.type,
        courseId,
        expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
        maxUses: parsed.data.maxUses,
      },
    });

    return NextResponse.json(coupon);
  } catch (error) {
    console.log("[COUPONS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
