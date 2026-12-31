import { InstructorApprovalBanner } from "@/components/instructor/instructor-approval-banner";
import { requireUser } from "@/lib/auth-utils";
import { redirect } from "next/navigation";

export default async function InstructorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  
  if (user.role !== "INSTRUCTOR" && user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <>
      <div className="container mx-auto px-4 py-8 max-w-5xl pb-0">
        <InstructorApprovalBanner isApproved={user.isApproved || user.role === "ADMIN"} />
      </div>
      {children}
    </>
  );
}
