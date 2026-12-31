"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth-utils";
import { redirect } from "next/navigation";

async function checkAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }
}

export async function deleteUser(userId: string) {
  await checkAdmin();
  try {
    await prisma.user.delete({
      where: { id: userId },
    });
    revalidatePath("/admin");
  } catch (error) {
    console.error("Failed to delete user:", error);
  }
}

export async function deleteCourse(courseId: string) {
  await checkAdmin();
  try {
    await prisma.course.delete({
      where: { id: courseId },
    });
    revalidatePath("/admin");
  } catch (error) {
    console.error("Failed to delete course:", error);
  }
}

export async function approveInstructor(userId: string) {
  await checkAdmin();
  await prisma.user.update({
    where: { id: userId },
    data: { isApproved: true },
  });
  revalidatePath("/admin");
}

export async function rejectInstructor(userId: string) {
  await checkAdmin();
  await prisma.user.update({
    where: { id: userId },
    data: { role: "STUDENT" },
  });
  revalidatePath("/admin");
}
