import { prisma } from "@/lib/db";
import { requireInstructor } from "@/lib/auth-utils";
import { NextResponse } from "next/server";
import { z } from "zod";

const nullableUrl = z.preprocess(
  (value) => (value === "" ? null : value),
  z.string().trim().url().nullable().optional()
);

const updateLessonSchema = z
  .object({
    title: z.string().trim().min(1).optional(),
    content: z.string().optional().nullable(),
    videoUrl: nullableUrl,
    pdfUrl: nullableUrl,
    durationSeconds: z.number().int().min(0).optional(),
    isFree: z.boolean().optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required",
  });

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ courseId: string; lessonId: string }> }
) {
  try {
    const user = await requireInstructor();

    if (!user.isApproved && user.role !== "ADMIN") {
      return new NextResponse("Account pending approval", { status: 403 });
    }

    const { courseId, lessonId } = await params;
    const parsed = updateLessonSchema.safeParse(await req.json());

    if (!parsed.success) {
      return new NextResponse("Invalid request body", { status: 400 });
    }

    const lesson = await prisma.lesson.findFirst({
      where: {
        id: lessonId,
        module: {
          course: {
            id: courseId,
            instructorId: user.id,
          },
        },
      },
      select: {
        id: true,
      },
    });

    if (!lesson) {
      return new NextResponse("Not found", { status: 404 });
    }

    const updatedLesson = await prisma.lesson.update({
      where: {
        id: lessonId,
      },
      data: parsed.data,
      include: {
        attachments: {
          orderBy: {
            createdAt: "asc",
          },
        },
      },
    });

    return NextResponse.json(updatedLesson);
  } catch (error) {
    console.error("[LESSON_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
