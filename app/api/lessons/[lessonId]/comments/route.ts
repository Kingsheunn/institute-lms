import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { findAccessibleLessonById } from "@/lib/lms-access";
import { z } from "zod";

const commentSchema = z
  .object({
    content: z.string().trim().min(1),
    parentId: z.string().min(1).optional().nullable(),
  })
  .strict();

// Get comments for a lesson
export async function GET(
  req: Request,
  { params }: { params: Promise<{ lessonId: string }> }
) {
  try {
    const { lessonId } = await params;
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const lesson = await findAccessibleLessonById({
      lessonId,
      user: session?.user
        ? {
            id: session.user.id,
            role: (session.user as { role?: string }).role ?? "STUDENT",
            isApproved: (session.user as { isApproved?: boolean }).isApproved,
          }
        : null,
    });

    if (!lesson) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const comments = await prisma.comment.findMany({
      where: {
        lessonId,
        parentId: null, // Only get top-level comments
      },
      include: {
        user: {
          select: {
            name: true,
            image: true,
          },
        },
        replies: {
          include: {
            user: {
              select: {
                name: true,
                image: true,
              },
            },
          },
          orderBy: {
            createdAt: "asc",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(comments);
  } catch (error) {
    console.log("[COMMENTS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// Create a comment
export async function POST(
  req: Request,
  { params }: { params: Promise<{ lessonId: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { lessonId } = await params;
    const lesson = await findAccessibleLessonById({
      lessonId,
      user: {
        id: session.user.id,
        role: (session.user as { role?: string }).role ?? "STUDENT",
        isApproved: (session.user as { isApproved?: boolean }).isApproved,
      },
    });

    if (!lesson) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const parsed = commentSchema.safeParse(await req.json());

    if (!parsed.success) {
      return new NextResponse("Invalid request body", { status: 400 });
    }

    const comment = await prisma.comment.create({
      data: {
        content: parsed.data.content,
        userId: session.user.id,
        lessonId,
        parentId: parsed.data.parentId || null,
      },
      include: {
        user: {
          select: {
            name: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json(comment);
  } catch (error) {
    console.log("[COMMENTS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
