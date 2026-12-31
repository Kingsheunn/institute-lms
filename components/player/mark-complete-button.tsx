"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function MarkCompleteButton({
  courseId,
  lessonId,
  isCompleted,
}: {
  courseId: string;
  lessonId: string;
  isCompleted: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const updateProgress = async () => {
    setLoading(true);

    try {
      const response = await fetch(`/api/courses/${courseId}/lessons/${lessonId}/progress`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isCompleted: !isCompleted }),
      });

      if (!response.ok) {
        throw new Error("Failed to update lesson progress");
      }

      toast.success(isCompleted ? "Lesson marked incomplete" : "Lesson marked complete");
      router.refresh();
    } catch {
      toast.error("Could not update progress");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button variant={isCompleted ? "secondary" : "outline"} size="sm" onClick={updateProgress} disabled={loading}>
      {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
      {isCompleted ? "Completed" : "Mark as Complete"}
    </Button>
  );
}
