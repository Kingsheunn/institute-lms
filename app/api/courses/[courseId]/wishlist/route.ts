import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { headers } from "next/headers";

// Toggle wishlist
export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { courseId } = await params;

    // Check if already in wishlist
    const existing = await prisma.wishlist.findUnique({
      where: {
        userId_courseId: {
          userId: session.user.id,
          courseId,
        },
      },
    });

    if (existing) {
      // Remove from wishlist
      await prisma.wishlist.delete({
        where: {
          id: existing.id,
        },
      });

      return NextResponse.json({ inWishlist: false });
    } else {
      // Add to wishlist
      await prisma.wishlist.create({
        data: {
          userId: session.user.id,
          courseId,
        },
      });

      return NextResponse.json({ inWishlist: true });
    }
  } catch (error) {
    console.log("[WISHLIST_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// Get wishlist status
export async function GET(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json({ inWishlist: false });
    }

    const { courseId } = await params;

    const wishlist = await prisma.wishlist.findUnique({
      where: {
        userId_courseId: {
          userId: session.user.id,
          courseId,
        },
      },
    });

    return NextResponse.json({ inWishlist: !!wishlist });
  } catch (error) {
    console.log("[WISHLIST_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
