import { requireUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, X } from "lucide-react";
import { AdminStats } from "@/components/admin/admin-stats";
import { UsersList } from "@/components/admin/users-list";
import { CoursesList } from "@/components/admin/courses-list";
import { approveInstructor, rejectInstructor } from "@/app/admin/actions";

export default async function AdminDashboard() {
  const user = await requireUser();

  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const pendingInstructors = await prisma.user.findMany({
    where: {
      role: "INSTRUCTOR",
      isApproved: false,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Admin Dashboard</h2>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="courses">Courses</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          <AdminStats />

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Pending Instructor Requests</CardTitle>
                <CardDescription>
                  Review and approve instructor account requests.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {pendingInstructors.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No pending requests.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {pendingInstructors.map((instructor) => (
                      <div
                        key={instructor.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div>
                          <h4 className="font-semibold">{instructor.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {instructor.email}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Requested: {instructor.createdAt.toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <form action={rejectInstructor.bind(null, instructor.id)}>
                            <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                              <X className="mr-2 h-4 w-4" />
                              Reject
                            </Button>
                          </form>
                          <form action={approveInstructor.bind(null, instructor.id)}>
                            <Button size="sm">
                              <Check className="mr-2 h-4 w-4" />
                              Approve
                            </Button>
                          </form>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
            
            <Card className="col-span-3">
               <CardHeader>
                <CardTitle>System Status</CardTitle>
                <CardDescription>
                  Platform health and performance.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Database</span>
                    <span className="text-sm text-green-500">Connected</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Storage</span>
                    <span className="text-sm text-green-500">Operational</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Email Service</span>
                    <span className="text-sm text-green-500">Operational</span>
                  </div>
                   <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Payment Gateway</span>
                    <span className="text-sm text-green-500">Operational</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="users" className="space-y-4">
          <UsersList />
        </TabsContent>
        
        <TabsContent value="courses" className="space-y-4">
          <CoursesList />
        </TabsContent>
      </Tabs>
    </div>
  );
}
