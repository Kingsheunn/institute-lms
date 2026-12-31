import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

// Validate and apply a coupon
export async function POST(req: Request) {
  try {
    const { code, courseId } = await req.json();

    if (!code || !courseId) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    const coupon = await prisma.coupon.findFirst({
      where: {
        code: code.toUpperCase(),
        OR: [{ courseId }, { courseId: null }], // Course-specific or global
      },
    });

    if (!coupon) {
      return new NextResponse("Invalid coupon code", { status: 404 });
    }

    // Check expiration
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return new NextResponse("Coupon has expired", { status: 400 });
    }

    // Check max uses
    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
      return new NextResponse("Coupon usage limit reached", { status: 400 });
    }

    return NextResponse.json({
      valid: true,
      discount: coupon.discount,
      type: coupon.type,
      couponId: coupon.id,
    });
  } catch (error) {
    console.log("[COUPON_VALIDATE]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
