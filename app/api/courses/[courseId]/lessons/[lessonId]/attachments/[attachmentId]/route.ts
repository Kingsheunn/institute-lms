import { prisma } from "@/lib/db";
import { requireInstructor } from "@/lib/auth-utils";
import { NextResponse } from "next/server";

export async function DELETE(
  req: Request,
  {
    params,
  }: {
    params: Promise<{
      courseId: string;
      lessonId: string;
      attachmentId: string;
    }>;
  }
) {
  try {
    const user = await requireInstructor();
    if (!user.isApproved && user.role !== "ADMIN") {
      return new NextResponse("Account pending approval", { status: 403 });
    }

    const { courseId, attachmentId } = await params;

    // Verify ownership
    const attachment = await prisma.attachment.findFirst({
      where: {
        id: attachmentId,
        lesson: {
          module: {
            course: {
              id: courseId,
              instructorId: user.id,
            },
          },
        },
      },
    });

    if (!attachment) {
      return new NextResponse("Not found", { status: 404 });
    }

    await prisma.attachment.delete({
      where: {
        id: attachmentId,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.log("[ATTACHMENT_DELETE]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
