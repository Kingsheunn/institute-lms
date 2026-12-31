import { prisma } from "@/lib/db";
import { requireInstructor } from "@/lib/auth-utils";
import { redirect } from "next/navigation";
import { CourseBuilder } from "@/components/instructor/course-builder/course-builder";
import { CourseDangerZone } from "@/components/instructor/course-builder/course-danger-zone";
import { CourseInfoForm } from "@/components/instructor/course-info-form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { getCoursePublishBlockers } from "@/lib/course-publishing";

export default async function EditCoursePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const user = await requireInstructor();
  const { courseId } = await params;

  const course = await prisma.course.findUnique({
    where: {
      id: courseId,
      instructorId: user.id,
    },
    include: {
      modules: {
        include: {
          lessons: {
            include: {
              attachments: {
                orderBy: {
                  createdAt: "asc",
                },
              },
            },
            orderBy: {
              order: "asc",
            },
          },
        },
        orderBy: {
          order: "asc",
        },
      },
    },
  });

  if (!course) {
    redirect("/instructor/courses");
  }

  const isApproved = user.role === "ADMIN" || user.isApproved;
  const publishBlockers = getCoursePublishBlockers(course);
  const courseInfo = {
    id: course.id,
    title: course.title,
    description: course.description,
    price: course.price,
    salePrice: course.salePrice,
    thumbnail: course.thumbnail,
    published: course.published,
    language: course.language,
    level: course.level,
    outcomes: course.outcomes,
    isBestseller: course.isBestseller,
    categoryId: course.categoryId,
  };
  const builderModules = course.modules.map((courseModule) => ({
    id: courseModule.id,
    title: courseModule.title,
    lessons: courseModule.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      content: lesson.content,
      videoUrl: lesson.videoUrl,
      pdfUrl: lesson.pdfUrl,
      durationSeconds: lesson.durationSeconds,
      isFree: lesson.isFree,
      attachments: lesson.attachments.map((attachment) => ({
        id: attachment.id,
        name: attachment.name,
        url: attachment.url,
      })),
    })),
  }));

  const categories = await prisma.category.findMany({
    orderBy: {
      name: "asc",
    },
  });

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
       
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/instructor">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Edit Course</h1>
            <p className="text-sm text-muted-foreground">{course.title}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
             <Link href="/instructor/courses">Exit</Link>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="curriculum" className="space-y-8">
        <TabsList>
          <TabsTrigger value="info">Course Information</TabsTrigger>
          <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="space-y-8">
          <CourseInfoForm course={courseInfo} categories={categories} publishBlockers={publishBlockers} />
        </TabsContent>

        <TabsContent value="curriculum">
          <CourseBuilder courseId={course.id} initialModules={builderModules} isApproved={isApproved} />
        </TabsContent>

        <TabsContent value="settings">
          <CourseDangerZone courseId={course.id} courseTitle={course.title} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
