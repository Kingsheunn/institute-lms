import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PlayCircle } from "lucide-react";
import Image from "next/image";

interface DashboardCourseCardProps {
  id: string;
  title: string;
  thumbnail: string | null;
  totalLessons: number;
  completedLessons: number;
  lastAccessed?: Date;
}

export function DashboardCourseCard({ course }: { course: DashboardCourseCardProps }) {
  const progress = Math.round((course.completedLessons / course.totalLessons) * 100) || 0;

  return (
    <Card className="group overflow-hidden border-border/50 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 bg-card h-full flex flex-col">
      <div className="relative aspect-video overflow-hidden bg-muted">
        {course.thumbnail ? (
          <Image
            src={course.thumbnail}
            alt={course.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
           <div className="flex items-center justify-center h-full text-muted-foreground">
             <PlayCircle className="h-12 w-12 opacity-50" />
           </div>
        )}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Button size="icon" variant="secondary" className="rounded-full h-12 w-12" asChild>
            <Link href={`/course/${course.id}`}>
              <PlayCircle className="h-6 w-6" />
            </Link>
          </Button>
        </div>
      </div>
      <CardHeader className="p-4 pb-2">
        <h3 className="font-bold text-lg line-clamp-2 group-hover:text-primary transition-colors">
          <Link href={`/course/${course.id}`}>
            {course.title}
          </Link>
        </h3>
      </CardHeader>
      <CardContent className="p-4 pt-0 flex-1">
        <div className="space-y-2 mt-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{progress}% Complete</span>
            <span>{course.completedLessons}/{course.totalLessons} Lessons</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </CardContent>
      <CardFooter className="p-4 border-t border-border/50 bg-muted/30">
        <Button className="w-full" size="sm" asChild>
          <Link href={`/course/${course.id}`}>
            {progress > 0 ? "Continue Learning" : "Start Course"}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
