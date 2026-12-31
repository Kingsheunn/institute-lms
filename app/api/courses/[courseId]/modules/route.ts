import { prisma } from "@/lib/db";
import { requireInstructor } from "@/lib/auth-utils";
import { NextResponse } from "next/server";
import { z } from "zod";
import { assertApprovedInstructorCourseOwner } from "@/lib/lms-access";

const moduleSchema = z.object({
  title: z.string().min(1),
}).strict();

const reorderModulesSchema = z
  .object({
    moduleIds: z.array(z.string().min(1)).min(1),
  })
  .strict();

export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const user = await requireInstructor();
    
    if (!user.isApproved && user.role !== "ADMIN") {
      return new NextResponse("Account pending approval", { status: 403 });
    }

    const { courseId } = await params;
    const json = await req.json();
    const parsed = moduleSchema.safeParse(json);

    if (!parsed.success) {
      return new NextResponse("Invalid request body", { status: 400 });
    }

    const course = await assertApprovedInstructorCourseOwner(courseId, user);

    if (!course) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const lastModule = await prisma.module.findFirst({
      where: {
        courseId: courseId,
      },
      orderBy: {
        order: "desc",
      },
    });

    const newOrder = lastModule ? lastModule.order + 1 : 1;

    const createdModule = await prisma.module.create({
      data: {
        title: parsed.data.title,
        courseId: courseId,
        order: newOrder,
      },
    });

    return NextResponse.json(createdModule);
  } catch (error) {
    console.error("[MODULES_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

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
    const parsed = reorderModulesSchema.safeParse(await req.json());

    if (!parsed.success) {
      return new NextResponse("Invalid request body", { status: 400 });
    }

    const course = await assertApprovedInstructorCourseOwner(courseId, user);

    if (!course) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const modules = await prisma.module.findMany({
      where: {
        id: {
          in: parsed.data.moduleIds,
        },
        courseId,
      },
      select: {
        id: true,
      },
    });

    if (modules.length !== parsed.data.moduleIds.length) {
      return new NextResponse("Invalid module order", { status: 400 });
    }

    await prisma.$transaction(
      parsed.data.moduleIds.map((moduleId, index) =>
        prisma.module.update({
          where: {
            id: moduleId,
          },
          data: {
            order: index + 1,
          },
        })
      )
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[MODULES_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
