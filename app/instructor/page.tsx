import { requireUser } from "@/lib/auth-utils";
import { InstructorStats } from "@/components/instructor/stats-cards";
import { RevenueChart } from "@/components/instructor/revenue-chart";
import { RecentActivity } from "@/components/instructor/recent-activity";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

async function getAnalytics(userId: string) {
  const courses = await prisma.course.findMany({
    where: { instructorId: userId },
    include: {
      enrollments: {
        select: { paidAt: true }
      }
    }
  });

  const monthlyRevenue: { [key: string]: number } = {};

  for (const course of courses) {
    for (const enrollment of course.enrollments) {
      const month = enrollment.paidAt.toLocaleString('default', { month: 'short' });
      const revenueForEnrollment = course.salePrice || course.price || 0;
      monthlyRevenue[month] = (monthlyRevenue[month] || 0) + revenueForEnrollment;
    }
  }

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const data = months.map(month => ({
    name: month,
    total: monthlyRevenue[month] || 0
  }));

  return data;
}

export default async function InstructorDashboard() {
  const user = await requireUser();

  if (user.role !== "INSTRUCTOR" && user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const analyticsData = await getAnalytics(user.id);

  const recentSales = await prisma.enrollment.findMany({
    where: {
      course: {
        instructorId: user.id,
      },
    },
    include: {
      user: true,
      course: true,
    },
    orderBy: {
      paidAt: "desc",
    },
    take: 5,
  });

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Instructor Dashboard</h2>
        <div className="flex items-center space-x-2">
          <Button asChild>
            <Link href="/instructor/create">
              <PlusCircle className="mr-2 h-4 w-4" />
              New Course
            </Link>
          </Button>
        </div>
      </div>
      
      <div className="space-y-4">
        <InstructorStats userId={user.id} />
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <RevenueChart data={analyticsData} />
          <RecentActivity data={recentSales} />
        </div>
      </div>
    </div>
  );
}
