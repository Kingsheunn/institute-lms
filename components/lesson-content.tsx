"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import { toast } from "sonner";

interface LessonContentProps {
  courseId: string;
  lessonId: string;
  initialContent: string | null;
  initialTitle: string;
  isCompleted: boolean;
}

export function LessonContent({
  courseId,
  lessonId,
  initialContent,
  initialTitle,
  isCompleted: initialIsCompleted,
}: LessonContentProps) {
  const [content, setContent] = useState<string | null>(initialContent);
  const [isCompleted, setIsCompleted] = useState(initialIsCompleted);
  const [loading, setLoading] = useState(false);

  // Offline Caching Logic
  useEffect(() => {
    const cacheKey = `lesson-${lessonId}`;
    
    if (initialContent) {
      // We have content from server, save to cache
      try {
        localStorage.setItem(cacheKey, JSON.stringify({
          content: initialContent,
          title: initialTitle,
          timestamp: Date.now()
        }));
      } catch (e) {
        console.error("Failed to cache lesson", e);
      }
    } else {
      // No content from server (maybe offline?), try to load from cache
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          setContent(parsed.content);
          toast.info("Loaded from offline cache");
        } catch (e) {
          console.error("Failed to load from cache", e);
        }
      }
    }
  }, [lessonId, initialContent, initialTitle]);

  const toggleCompletion = async () => {
    setLoading(true);
    const newState = !isCompleted;
    setIsCompleted(newState); // Optimistic update

    try {
      const res = await fetch(`/api/courses/${courseId}/lessons/${lessonId}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isCompleted: newState }),
      });

      if (!res.ok) throw new Error("Failed to update progress");
      toast.success(newState ? "Lesson completed!" : "Lesson marked as incomplete");
    } catch {
      setIsCompleted(!newState); // Revert
      toast.error("Failed to save progress");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">{initialTitle}</h1>
        <Button
          variant={isCompleted ? "default" : "outline"}
          onClick={toggleCompletion}
          disabled={loading}
          className="gap-2"
        >
          <CheckCircle className={`h-4 w-4 ${isCompleted ? "fill-current" : ""}`} />
          {isCompleted ? "Completed" : "Mark Complete"}
        </Button>
      </div>

      <div className="prose dark:prose-invert max-w-none">
        {content ? (
          <ReactMarkdown>{content}</ReactMarkdown>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <p>No content available.</p>
            <p className="text-sm">If you are offline, this lesson might not be cached yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
