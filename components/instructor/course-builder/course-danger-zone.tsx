"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type CourseDangerZoneProps = {
  courseId: string;
  courseTitle: string;
};

export function CourseDangerZone({ courseId, courseTitle }: CourseDangerZoneProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  async function deleteCourse() {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/courses/${courseId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete course");
      }

      toast.success("Course deleted");
      router.push("/instructor/courses");
      router.refresh();
    } catch {
      toast.error("Could not delete course");
      setIsDeleting(false);
    }
  }

  return (
    <div className="rounded-xl border border-destructive/30 bg-card p-6">
      <h3 className="mb-4 font-bold text-destructive">Danger Zone</h3>
      <p className="mb-4 text-sm text-muted-foreground">
        Delete “{courseTitle}” and all of its modules, lessons, enrollments, reviews, and resources.
      </p>
      {isConfirming ? (
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button variant="destructive" onClick={deleteCourse} disabled={isDeleting}>
            {isDeleting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="mr-2 h-4 w-4" />
            )}
            Confirm Delete
          </Button>
          <Button variant="outline" onClick={() => setIsConfirming(false)} disabled={isDeleting}>
            Cancel
          </Button>
        </div>
      ) : (
        <Button variant="destructive" onClick={() => setIsConfirming(true)}>
          <Trash2 className="mr-2 h-4 w-4" />
          Delete Course
        </Button>
      )}
    </div>
  );
}
