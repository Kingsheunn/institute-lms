import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Users, BookOpen, TrendingUp } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/format";

interface InstructorStatsProps {
  userId: string;
}

export async function InstructorStats({ userId }: InstructorStatsProps) {
  const courses = await prisma.course.findMany({
    where: {
      instructorId: userId,
    },
    include: {
      _count: {
        select: {
          enrollments: true,
        },
      },
    },
  });

  const totalCourses = courses.length;
  const activeCourses = courses.filter((course) => course.published).length;
  
  const totalStudents = courses.reduce((acc, course) => {
    return acc + course._count.enrollments;
  }, 0);

  const totalRevenue = courses.reduce((acc, course) => {
    const price = course.salePrice || course.price || 0;
    return acc + (price * course._count.enrollments);
  }, 0);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatPrice(totalRevenue)}</div>
          <p className="text-xs text-muted-foreground">
            Lifetime earnings
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Students</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalStudents}</div>
          <p className="text-xs text-muted-foreground">
            Across all courses
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Courses</CardTitle>
          <BookOpen className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{activeCourses}</div>
          <p className="text-xs text-muted-foreground">
            {totalCourses - activeCourses} draft courses
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalStudents}</div>
          <p className="text-xs text-muted-foreground">
            Course enrollments
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

