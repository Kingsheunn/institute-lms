import { prisma } from "@/lib/db";
import { requireInstructor } from "@/lib/auth-utils";
import { NextResponse } from "next/server";
import { assertApprovedInstructorCourseOwner } from "@/lib/lms-access";
import { getCoursePublishBlockers } from "@/lib/course-publishing";
import { z } from "zod";

const updateCourseSchema = z
  .object({
    title: z.string().min(1).optional(),
    description: z.string().optional().nullable(),
    price: z.number().min(0).optional().nullable(),
    salePrice: z.number().min(0).optional().nullable(),
    thumbnail: z.string().optional().nullable(),
    published: z.boolean().optional(),
    language: z.string().min(1).optional(),
    level: z.string().min(1).optional(),
    outcomes: z.array(z.string().min(1)).optional(),
    isBestseller: z.boolean().optional(),
    categoryId: z.string().min(1).optional().nullable(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required",
  });

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const user = await requireInstructor();
    
    if (!user.isApproved && user.role !== "ADMIN") {
      return new NextResponse("Account pending approval", { status: 403 });
    }

    const { courseId } = await params;
    const parsed = updateCourseSchema.safeParse(await req.json());

    if (!parsed.success) {
      return new NextResponse("Invalid request body", { status: 400 });
    }

    const course = await assertApprovedInstructorCourseOwner(courseId, user);

    if (!course) {
      return new NextResponse("Not found", { status: 404 });
    }

    if (parsed.data.published === true) {
      const publishCandidate = await prisma.course.findUnique({
        where: {
          id: courseId,
        },
        include: {
          modules: {
            include: {
              lessons: true,
            },
          },
        },
      });

      if (!publishCandidate) {
        return new NextResponse("Not found", { status: 404 });
      }

      const blockers = getCoursePublishBlockers({
        ...publishCandidate,
        ...parsed.data,
        modules: publishCandidate.modules,
      });

      if (blockers.length > 0) {
        return NextResponse.json(
          {
            error: "Course is not ready to publish",
            blockers,
          },
          { status: 400 }
        );
      }
    }

    const updatedCourse = await prisma.course.update({
      where: {
        id: courseId,
      },
      data: parsed.data,
    });

    return NextResponse.json(updatedCourse);
  } catch (error) {
    console.log("[COURSE_ID_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const user = await requireInstructor();

    if (!user.isApproved && user.role !== "ADMIN") {
      return new NextResponse("Account pending approval", { status: 403 });
    }

    const { courseId } = await params;
    const course = await assertApprovedInstructorCourseOwner(courseId, user);

    if (!course) {
      return new NextResponse("Not found", { status: 404 });
    }

    await prisma.course.delete({
      where: {
        id: courseId,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[COURSE_ID_DELETE]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
