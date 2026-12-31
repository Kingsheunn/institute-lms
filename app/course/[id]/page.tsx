import { prisma } from "@/lib/db";
import Image from "next/image";
import { getUser } from "@/lib/auth-utils";
import { Button } from "@/components/ui/button";
import { CheckCircle, Globe, Calendar, Award, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { EnrollButton } from "@/components/enroll-button";
import { Metadata } from "next";
import { Curriculum } from "@/components/course/curriculum";
import { InstructorBio } from "@/components/course/instructor-bio";
import { notFound } from "next/navigation";
import { canViewCourseDetail } from "@/lib/course-visibility";
import { buildCourseFacts } from "@/lib/course-display";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const course = await prisma.course.findUnique({
    where: { id },
  });

  return {
    title: course?.title || "Course Details",
    description: course?.description || "Course details and curriculum.",
  };
}

export default async function CourseDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getUser();
  const userId = user?.id;
  const { id } = await params;
  const courseId = id;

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
      instructor: true,
      category: true,
      reviews: {
        select: {
          rating: true,
        },
      },
      enrollments: {
        select: {
          userId: true,
        },
      },
    },
  });

  if (!course) {
    notFound();
  }

  if (
    !canViewCourseDetail({
      course,
      user: user ? { id: user.id, role: user.role } : null,
    })
  ) {
    notFound();
  }

  const enrollment = userId
    ? await prisma.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId,
            courseId,
          },
        },
      })
    : null;

  const isEnrolled = !!enrollment;

  const instructorCourseCount = await prisma.course.count({
    where: {
      instructorId: course.instructorId,
      published: true,
    },
  });

  const facts = buildCourseFacts({ course, instructorCourseCount });
  const effectivePrice = course.salePrice ?? course.price;
  const updatedLabel = course.updatedAt.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
  const firstLessonId = course.modules[0]?.lessons[0]?.id;

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Hero Section */}
      <div className="bg-gradient-to-b from-primary/5 to-background border-b border-border/50">
        <div className="container mx-auto px-4 md:px-6 py-12 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center gap-2 text-sm font-medium text-primary mb-4">
                <Link href="/courses" className="hover:underline flex items-center gap-1">
                  <ArrowLeft className="h-4 w-4" />
                  Back to Courses
                </Link>
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-primary">
                <span className="bg-primary/10 px-2 py-1 rounded">{facts.categoryName}</span>
                <span>&gt;</span>
                <span>{facts.level}</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight">
                {course.title}
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {course.description || "Master the skills you need to succeed in this comprehensive course designed for all levels."}
              </p>
              
              <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-amber-500" />
                  <span>{course.isBestseller ? "Best Seller" : facts.durationLabel}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  <span>{facts.language}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>Last updated {updatedLabel}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4">
                <div className="flex items-center gap-2">
                  {facts.instructorImage ? (
                    <Image
                      src={facts.instructorImage}
                      alt={facts.instructorName}
                      width={40}
                      height={40}
                      className="rounded-full border border-border"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-muted text-sm font-semibold">
                      {facts.instructorName[0]}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium">
                      Created by <span className="text-primary underline">{facts.instructorName}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* What you'll learn */}
            <div className="bg-card rounded-xl border border-border/50 p-6 shadow-sm">
              <h3 className="text-xl font-bold mb-4">What you&apos;ll learn</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {facts.outcomes.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    The instructor is still finalizing this course&apos;s learning outcomes.
                  </p>
                ) : (
                  facts.outcomes.map((outcome) => (
                    <div key={outcome} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span>{outcome}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Curriculum */}
            <Curriculum modules={course.modules} isEnrolled={isEnrolled} />

            {/* Instructor */}
            <InstructorBio
              instructor={{
                name: facts.instructorName,
                avatar: facts.instructorImage,
                headline: facts.instructorHeadline,
                bio: facts.instructorBio || "This instructor has not added a bio yet.",
                rating: facts.averageRating,
                students: facts.studentCount,
                courses: facts.instructorCourseCount,
              }}
            />
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Course Preview Card */}
              <div className="bg-card rounded-xl border border-border shadow-lg overflow-hidden">
                <div className="relative aspect-video bg-muted">
                  {course.thumbnail ? (
                    <Image 
                      src={course.thumbnail} 
                      alt={course.title} 
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      No Preview Available
                    </div>
                  )}
                  {/* Play Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 group hover:bg-black/30 transition-colors cursor-pointer">
                    <div className="h-16 w-16 rounded-full bg-white/90 flex items-center justify-center shadow-xl backdrop-blur-sm transition-transform hover:scale-110">
                      <div className="w-0 h-0 border-t-[10px] border-t-transparent border-l-[18px] border-l-primary border-b-[10px] border-b-transparent ml-1"></div>
                    </div>
                  </div>
                </div>
                
                <div className="p-6 space-y-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold">{effectivePrice ? `$${effectivePrice}` : "Free"}</span>
                    {course.salePrice && course.price && course.salePrice < course.price ? (
                      <span className="text-muted-foreground line-through text-sm">${course.price}</span>
                    ) : null}
                  </div>

                  {isEnrolled ? (
                    <Button size="lg" className="w-full text-lg h-12" asChild>
                      {firstLessonId ? (
                        <Link href={`/learn/${course.id}/${firstLessonId}`}>Continue Learning</Link>
                      ) : (
                        <Link href={`/course/${course.id}`}>No lessons available</Link>
                      )}
                    </Button>
                  ) : (
                    <EnrollButton courseId={course.id} price={effectivePrice} />
                  )}

                  <div className="space-y-3 text-sm text-muted-foreground">
                    <p className="font-medium text-foreground">This course includes:</p>
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      <span>Full lifetime access</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4" />
                      <span>Certificate of completion</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
