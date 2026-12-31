import { prisma } from "@/lib/db";
import { getUser, requireInstructor } from "@/lib/auth-utils";
import { NextResponse } from "next/server";
import { findAccessibleLessonForUser } from "@/lib/lms-access";
import { z } from "zod";

const attachmentSchema = z
  .object({
    name: z.string().trim().min(1),
    url: z.string().url(),
  })
  .strict();

export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string; lessonId: string }> }
) {
  try {
    const user = await requireInstructor();
    
    if (!user.isApproved && user.role !== "ADMIN") {
      return new NextResponse("Account pending approval", { status: 403 });
    }

    const { courseId, lessonId } = await params;
    const parsed = attachmentSchema.safeParse(await req.json());

    if (!parsed.success) {
      return new NextResponse("Invalid request body", { status: 400 });
    }

    // Verify the lesson belongs to this instructor's course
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
    });

    if (!lesson) {
      return new NextResponse("Not found", { status: 404 });
    }

    const attachment = await prisma.attachment.create({
      data: {
        name: parsed.data.name,
        url: parsed.data.url,
        lessonId,
      },
    });

    return NextResponse.json(attachment);
  } catch (error) {
    console.log("[ATTACHMENTS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ courseId: string; lessonId: string }> }
) {
  try {
    const user = await getUser();
    const { courseId, lessonId } = await params;
    const lesson = await findAccessibleLessonForUser({
      courseId,
      lessonId,
      user,
    });

    if (!lesson) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const attachments = await prisma.attachment.findMany({
      where: {
        lessonId,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    return NextResponse.json(attachments);
  } catch (error) {
    console.log("[ATTACHMENTS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
