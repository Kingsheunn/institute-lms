"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import Link from "next/link";


export default function CreateCoursePage() {
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });

      if (!response.ok) {
        throw new Error("Failed to create course");
      }

      const course = await response.json();
      toast.success("Course created");
      router.push(`/instructor/courses/${course.id}`);
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto flex flex-col items-center justify-center h-screen p-6">
      <h1 className="text-2xl font-bold mb-6">Name your course</h1>
      <p className="text-muted-foreground mb-8 text-center">
        What would you like to name your course? Don&apos;t worry, you can change this later.
      </p>
      
      <form onSubmit={onSubmit} className="w-full space-y-8">
        <div className="space-y-2">
          <Label htmlFor="title">Course Title</Label>
          <Input
            id="title"
            disabled={loading}
            placeholder="e.g. Advanced Web Development"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-x-2">
          <Button type="button" variant="ghost" asChild>
            <Link href="/instructor/courses">Cancel</Link>
          </Button>
          <Button type="submit" disabled={!title || loading}>
            Continue
          </Button>
        </div>
      </form>
    </div>
  );
}
