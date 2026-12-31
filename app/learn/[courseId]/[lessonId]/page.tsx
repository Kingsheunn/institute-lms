import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth-utils";
import { VideoPlayer } from "@/components/player/video-player";
import { LessonSidebar } from "@/components/player/lesson-sidebar";
import { MarkCompleteButton } from "@/components/player/mark-complete-button";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { buildLessonNavigation, buildModulesWithProgress } from "@/lib/lesson-navigation";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>;
}) {
  const user = await requireUser();
  const { courseId, lessonId } = await params;

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      modules: {
        include: {
          lessons: {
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
    return <div>Course not found</div>;
  }

  // Verify enrollment
  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: user.id,
        courseId: courseId,
      },
    },
  });

  if (!enrollment) {
    redirect(`/course/${courseId}`);
  }

  const currentLesson = course.modules
    .flatMap((m) => m.lessons)
    .find((l) => l.id === lessonId);

  if (!currentLesson) {
    return <div>Lesson not found</div>;
  }

  const userProgress = await prisma.progress.findMany({
    where: {
      userId: user.id,
      lessonId: {
        in: course.modules.flatMap((m) => m.lessons.map((lesson) => lesson.id)),
      },
    },
    select: {
      lessonId: true,
    },
  });
  const completedLessonIds = new Set(userProgress.map((progress) => progress.lessonId));
  const modulesWithProgress = buildModulesWithProgress(course.modules, completedLessonIds);
  const navigation = buildLessonNavigation(course.modules, lessonId);
  const isCurrentLessonCompleted = completedLessonIds.has(lessonId);

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="h-16 border-b border-border/50 flex items-center px-4 justify-between bg-card/50 backdrop-blur-sm z-10">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard">
              <ChevronLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div className="flex flex-col">
            <h1 className="font-bold text-sm md:text-base line-clamp-1">{course.title}</h1>
            <span className="text-xs text-muted-foreground line-clamp-1">{currentLesson.title}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <MarkCompleteButton
            courseId={courseId}
            lessonId={lessonId}
            isCompleted={isCurrentLessonCompleted}
          />
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-muted/10">
          <div className="max-w-4xl mx-auto space-y-8">
            <VideoPlayer title={currentLesson.title} videoUrl={currentLesson.videoUrl} />
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">{currentLesson.title}</h2>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={!navigation.previousLesson} asChild={!!navigation.previousLesson}>
                    {navigation.previousLesson ? (
                      <Link href={`/learn/${courseId}/${navigation.previousLesson.id}`}>
                        <ChevronLeft className="mr-2 h-4 w-4" /> Previous
                      </Link>
                    ) : (
                      <span>
                        <ChevronLeft className="mr-2 h-4 w-4" /> Previous
                      </span>
                    )}
                  </Button>
                  <Button size="sm" disabled={!navigation.nextLesson} asChild={!!navigation.nextLesson}>
                    {navigation.nextLesson ? (
                      <Link href={`/learn/${courseId}/${navigation.nextLesson.id}`}>
                        Next <ChevronRight className="ml-2 h-4 w-4" />
                      </Link>
                    ) : (
                      <span>
                        Next <ChevronRight className="ml-2 h-4 w-4" />
                      </span>
                    )}
                  </Button>
                </div>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                {currentLesson.content || "No content available for this lesson."}
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-80 hidden lg:block h-full">
          <LessonSidebar 
            courseId={courseId} 
            modules={modulesWithProgress} 
            currentLessonId={lessonId} 
          />
        </div>
      </div>
    </div>
  );
}
