import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth-utils";
import { NextResponse } from "next/server";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const user = await requireUser();
    const { courseId } = await params;

    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course || !course.published) {
      return new NextResponse("Not Found", { status: 404 });
    }

    if (course.price === 0 || course.price === null) {
      const enrollment = await prisma.enrollment.upsert({
        where: {
          userId_courseId: {
            userId: user.id,
            courseId: courseId,
          },
        },
        update: {},
        create: {
          userId: user.id,
          courseId: courseId,
        },
      });
      return NextResponse.json(enrollment);
    }

    return new NextResponse("Payment Required", { status: 402 });
  } catch (error) {
    console.error("[ENROLLMENT_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
