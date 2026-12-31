import { auth } from "./auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function getSession() {
  return await auth.api.getSession({
    headers: await headers(),
  });
}

export async function getUser() {
  const session = await getSession();
  if (!session?.user) {
    return null;
  }
  
  // Fetch complete user data from database to ensure role and isApproved are included
  const { prisma } = await import("./db");
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      emailVerified: true,
      name: true,
      image: true,
      role: true,
      isApproved: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  
  return user;
}

export async function requireUser() {
  const user = await getUser();
  if (!user) {
    redirect("/sign-in");
  }
  return user as typeof user & { role: "ADMIN" | "INSTRUCTOR" | "STUDENT" };
}

export async function requireInstructor() {
  const user = await requireUser();
  if (user.role !== "INSTRUCTOR" && user.role !== "ADMIN") {
    redirect("/");
  }
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    redirect("/");
  }
  return user;
}

export async function requireApprovedInstructor() {
  const user = await requireUser();
  if ((user.role !== "INSTRUCTOR" && user.role !== "ADMIN") || !user.isApproved) {
    redirect("/");
  }
  return user;
}
