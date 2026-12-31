import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth-utils";
import { NextResponse } from "next/server";
import { z } from "zod";
import { findAccessibleLessonForUser } from "@/lib/lms-access";

const progressSchema = z.object({
  isCompleted: z.boolean(),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string; lessonId: string }> }
) {
  try {
    const user = await requireUser();
    const { courseId, lessonId } = await params;
    const json = await req.json();
    const parsed = progressSchema.safeParse(json);

    if (!parsed.success) {
      return new NextResponse("Invalid request body", { status: 400 });
    }

    const lesson = await findAccessibleLessonForUser({
      courseId,
      lessonId,
      user,
    });

    if (!lesson) {
      return new NextResponse("Not Found", { status: 404 });
    }

    if (!parsed.data.isCompleted) {
      await prisma.progress.deleteMany({
        where: {
          userId: user.id,
          lessonId: lessonId,
        },
      });

      return NextResponse.json({ completed: false });
    }

    const progress = await prisma.progress.upsert({
      where: {
        userId_lessonId: {
          userId: user.id,
          lessonId: lessonId,
        },
      },
      update: {
        completedAt: new Date(),
      },
      create: {
        userId: user.id,
        lessonId: lessonId,
        completedAt: new Date(),
      },
    });

    return NextResponse.json(progress);
  } catch (error) {
    console.error("[PROGRESS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
