import { CourseCard } from "@/components/courses/course-card";
import { CourseFilters } from "@/components/courses/course-filters";
import { CourseSearch } from "@/components/courses/course-search";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Filter } from "lucide-react";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { buildCourseFacts } from "@/lib/course-display";

interface CoursesPageProps {
  searchParams: Promise<{
    title?: string;
    categoryId?: string;
    sort?: string;
  }>;
}

export default async function CoursesPage({ searchParams }: CoursesPageProps) {
  const { title, categoryId, sort = "newest" } = await searchParams;

  const categories = await prisma.category.findMany({
    orderBy: {
      name: "asc",
    },
  });

  const courses = await prisma.course.findMany({
    where: {
      published: true,
      title: {
        contains: title,
        mode: "insensitive",
      },
      categoryId: categoryId,
    },
    include: {
      category: true,
      instructor: true,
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
      modules: {
        include: {
          lessons: {
            orderBy: {
              order: "asc",
            },
          },
        },
      },
    },
    orderBy:
      sort === "price-low"
        ? { price: "asc" }
        : sort === "price-high"
          ? { price: "desc" }
          : sort === "popular"
            ? { enrollments: { _count: "desc" } }
            : { createdAt: "desc" },
  });

  return (
    <div className="container mx-auto px-4 md:px-6 py-12">
      <div className="mb-8">
        <Link href="/dashboard" className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 shrink-0 hidden md:block">
          <CourseFilters categories={categories} />
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          <div className="mb-4 md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="w-full">
                  <Filter className="mr-2 h-4 w-4" />
                  Filter courses
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <SheetHeader>
                  <SheetTitle>Filter courses</SheetTitle>
                  <SheetDescription>
                    Narrow the catalog by category.
                  </SheetDescription>
                </SheetHeader>
                <div className="px-4">
                  <CourseFilters categories={categories} />
                </div>
              </SheetContent>
            </Sheet>
          </div>

          <CourseSearch title={title} sort={sort} />
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {courses.length === 0 && (
              <div className="col-span-full rounded-xl border border-dashed bg-card p-10 text-center">
                <h2 className="text-xl font-semibold">No published courses match this search</h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  Try clearing filters or searching for another topic. Published demo courses appear after the seed script runs.
                </p>
                <Button asChild className="mt-6">
                  <Link href="/courses">Reset catalog</Link>
                </Button>
              </div>
            )}
            {courses.map((course) => {
              const facts = buildCourseFacts({
                course,
                instructorCourseCount: 0,
              });

              return (
                <CourseCard
                  key={course.id}
                  course={{
                    id: course.id,
                    title: course.title,
                    description: course.description || "",
                    thumbnail: course.thumbnail || "",
                    instructor: {
                      name: facts.instructorName,
                      avatar: facts.instructorImage || "",
                    },
                    rating: facts.averageRating,
                    students: facts.studentCount,
                    duration: facts.durationLabel,
                    lessons: facts.lessonCount,
                    price: course.salePrice || course.price || 0,
                    category: facts.categoryName,
                  }}
                />
              );
            })}
          </div>

          {/* Pagination - To be implemented */}
          {/* <div className="flex items-center justify-center gap-2">
            ...
          </div> */}
        </div>
      </div>
    </div>
  );
}
