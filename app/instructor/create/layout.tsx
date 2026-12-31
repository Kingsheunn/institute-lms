import { requireUser } from "@/lib/auth-utils";

export default async function CreateCourseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser();

  return <>{children}</>;
}
