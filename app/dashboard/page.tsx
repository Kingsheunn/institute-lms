import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth-utils";
import { DashboardCourseCard } from "@/components/dashboard/dashboard-course-card";
import { DashboardStats } from "@/components/dashboard/dashboard-stats";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default async function DashboardPage() {
  const user = await requireUser();

  const enrollments = await prisma.enrollment.findMany({
    where: {
      userId: user.id,
    },
    include: {
      course: {
        include: {
          modules: {
            include: {
              lessons: true,
            }
          },
        },
      },
    },
    orderBy: {
      paidAt: "desc",
    },
  });

  // Get user's progress (completed lessons)
  const userProgress = await prisma.progress.findMany({
    where: {
      userId: user.id,
    },
    select: {
      lessonId: true,
      completedAt: true,
    },
  });

  const completedLessonIds = new Set(userProgress.map((p) => p.lessonId));

  // Calculate completed courses (all lessons completed)
  let completedCourses = 0;
  const courseProgress: Record<string, { total: number; completed: number }> = {};

  for (const enrollment of enrollments) {
    const totalLessons = enrollment.course.modules.reduce(
      (acc, module) => acc + module.lessons.length,
      0
    );
    
    const completedLessons = enrollment.course.modules.reduce(
      (acc, module) =>
        acc + module.lessons.filter((lesson) => completedLessonIds.has(lesson.id)).length,
      0
    );

    courseProgress[enrollment.course.id] = { total: totalLessons, completed: completedLessons };

    if (totalLessons > 0 && completedLessons === totalLessons) {
      completedCourses++;
    }
  }

  // Calculate hours learned (rough estimate: 10 minutes per completed lesson)
  const totalCompletedLessons = userProgress.length;
  const hoursLearned = Math.round((totalCompletedLessons * 10) / 60 * 10) / 10; // Round to 1 decimal

  // Calculate streak (consecutive days with progress)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  let streak = 0;
  const progressDates = userProgress
    .map((p) => {
      const date = new Date(p.completedAt);
      date.setHours(0, 0, 0, 0);
      return date.getTime();
    })
    .sort((a, b) => b - a); // Sort descending (most recent first)

  const uniqueDates = [...new Set(progressDates)];

  for (let i = 0; i < uniqueDates.length; i++) {
    const expectedDate = new Date(today);
    expectedDate.setDate(expectedDate.getDate() - i);
    expectedDate.setHours(0, 0, 0, 0);

    if (uniqueDates[i] === expectedDate.getTime()) {
      streak++;
    } else if (i === 0 && uniqueDates[0] === new Date(today.getTime() - 86400000).getTime()) {
      // Allow streak to start from yesterday if no progress today
      streak++;
    } else {
      break;
    }
  }

  const stats = {
    totalCourses: enrollments.length,
    completedCourses,
    hoursLearned,
    streak,
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      <div className="bg-white dark:bg-gray-950 border-b">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-2">Welcome back, {user.name}</h1>
          <p className="text-muted-foreground">Here&apos;s what&apos;s happening with your courses today.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <DashboardStats {...stats} />

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">My Learning</h2>
          <Button variant="ghost" asChild>
            <Link href="/courses">
              Browse All Courses <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        
        {enrollments.length === 0 ? (
          <div className="text-center py-24 bg-white dark:bg-gray-950 rounded-xl border border-dashed">
            <div className="max-w-md mx-auto space-y-4">
              <h3 className="text-xl font-semibold">You haven&apos;t enrolled in any courses yet.</h3>
              <p className="text-muted-foreground">
                Explore our catalog to find the perfect course for you.
              </p>
              <Button asChild>
                <Link href="/courses">Browse Courses</Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {enrollments.map((enrollment) => {
              const progress = courseProgress[enrollment.course.id] || { total: 0, completed: 0 };

              return (
                <DashboardCourseCard
                  key={enrollment.course.id}
                  course={{
                    id: enrollment.course.id,
                    title: enrollment.course.title,
                    thumbnail: enrollment.course.thumbnail,
                    totalLessons: progress.total,
                    completedLessons: progress.completed,
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
