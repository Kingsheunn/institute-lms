import { prisma } from "@/lib/db";
import { requireInstructor } from "@/lib/auth-utils";
import { NextResponse } from "next/server";
import { z } from "zod";
import { assertApprovedInstructorCourseOwner } from "@/lib/lms-access";

const lessonSchema = z.object({
  title: z.string().min(1),
}).strict();

const reorderLessonsSchema = z
  .object({
    lessonIds: z.array(z.string().min(1)).min(1),
  })
  .strict();

export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string; moduleId: string }> }
) {
  try {
    const user = await requireInstructor();
    
    if (!user.isApproved && user.role !== "ADMIN") {
      return new NextResponse("Account pending approval", { status: 403 });
    }

    const { courseId, moduleId } = await params;
    const json = await req.json();
    const parsed = lessonSchema.safeParse(json);

    if (!parsed.success) {
      return new NextResponse("Invalid request body", { status: 400 });
    }

    const course = await assertApprovedInstructorCourseOwner(courseId, user);

    if (!course) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const courseModule = await prisma.module.findFirst({
      where: {
        id: moduleId,
        courseId,
      },
    });

    if (!courseModule) {
      return new NextResponse("Module not found", { status: 404 });
    }

    const lastLesson = await prisma.lesson.findFirst({
      where: {
        moduleId: moduleId,
      },
      orderBy: {
        order: "desc",
      },
    });

    const newOrder = lastLesson ? lastLesson.order + 1 : 1;

    const lesson = await prisma.lesson.create({
      data: {
        title: parsed.data.title,
        moduleId: moduleId,
        order: newOrder,
      },
    });

    return NextResponse.json(lesson);
  } catch (error) {
    console.error("[LESSONS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ courseId: string; moduleId: string }> }
) {
  try {
    const user = await requireInstructor();

    if (!user.isApproved && user.role !== "ADMIN") {
      return new NextResponse("Account pending approval", { status: 403 });
    }

    const { courseId, moduleId } = await params;
    const parsed = reorderLessonsSchema.safeParse(await req.json());

    if (!parsed.success) {
      return new NextResponse("Invalid request body", { status: 400 });
    }

    const course = await assertApprovedInstructorCourseOwner(courseId, user);

    if (!course) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const courseModule = await prisma.module.findFirst({
      where: {
        id: moduleId,
        courseId,
      },
    });

    if (!courseModule) {
      return new NextResponse("Module not found", { status: 404 });
    }

    const lessons = await prisma.lesson.findMany({
      where: {
        id: {
          in: parsed.data.lessonIds,
        },
        moduleId,
      },
      select: {
        id: true,
      },
    });

    if (lessons.length !== parsed.data.lessonIds.length) {
      return new NextResponse("Invalid lesson order", { status: 400 });
    }

    await prisma.$transaction(
      parsed.data.lessonIds.map((lessonId, index) =>
        prisma.lesson.update({
          where: {
            id: lessonId,
          },
          data: {
            order: index + 1,
          },
        })
      )
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[LESSONS_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
