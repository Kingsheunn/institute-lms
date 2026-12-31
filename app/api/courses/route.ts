import { prisma } from "@/lib/db";
import { requireInstructor } from "@/lib/auth-utils";
import { NextResponse } from "next/server";
import { z } from "zod";

const courseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  price: z.number().min(0).optional(),
  salePrice: z.number().min(0).optional(),
  thumbnail: z.string().optional(),
  published: z.boolean().optional(),
  language: z.string().min(1).optional(),
  level: z.string().min(1).optional(),
  outcomes: z.array(z.string().min(1)).optional(),
  isBestseller: z.boolean().optional(),
  categoryId: z.string().min(1).optional().nullable(),
}).strict();

export async function POST(req: Request) {
  try {
    const user = await requireInstructor();
    if (!user.isApproved && user.role !== "ADMIN") {
      return new NextResponse("Account pending approval", { status: 403 });
    }

    const json = await req.json();
    const body = courseSchema.parse(json);

    const course = await prisma.course.create({
      data: {
        ...body,
        instructorId: user.id,
      },
    });

    return NextResponse.json(course);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return new NextResponse(JSON.stringify(error.issues), { status: 400 });
    }
    console.error("[COURSES_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get("categoryId");
    const title = searchParams.get("title");

    const courses = await prisma.course.findMany({
      where: {
        published: true,
        categoryId: categoryId || undefined,
        title: {
          contains: title || undefined,
          mode: "insensitive",
        },
      },
      include: {
        modules: {
          select: {
            lessons: {
              orderBy: {
                order: "asc",
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(courses);
  } catch (error) {
    console.error("[COURSES_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
