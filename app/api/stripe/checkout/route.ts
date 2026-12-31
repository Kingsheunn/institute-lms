import { stripe } from "@/lib/stripe";
import { requireUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { z } from "zod";

const checkoutSchema = z
  .object({
    courseId: z.string().min(1),
  })
  .strict();

export async function POST(
  req: Request
) {
  try {
    const user = await requireUser();
    const parsed = checkoutSchema.safeParse(await req.json());

    if (!parsed.success) {
      return new NextResponse("Invalid request body", { status: 400 });
    }

    const { courseId } = parsed.data;

    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    const effectivePrice = course?.salePrice ?? course?.price;

    if (!course || !course.published || !effectivePrice || effectivePrice <= 0) {
      return new NextResponse("Not Found or Free", { status: 404 });
    }

    const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = [
      {
        quantity: 1,
        price_data: {
          currency: "USD",
          product_data: {
            name: course.title,
            description: course.description || undefined,
          },
          unit_amount: Math.round(effectivePrice * 100),
        },
      },
    ];

    const session = await stripe.checkout.sessions.create({
      customer_email: user.email,
      line_items,
      mode: "payment",
      success_url: `${process.env.BETTER_AUTH_URL}/course/${course.id}?success=1`,
      cancel_url: `${process.env.BETTER_AUTH_URL}/course/${course.id}?canceled=1`,
      metadata: {
        courseId: course.id,
        userId: user.id,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("[STRIPE_CHECKOUT]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
