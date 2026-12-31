import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, Clock, BookOpen } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Image from "next/image";

interface CourseCardProps {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  instructor: {
    name: string;
    avatar: string;
  };
  rating: number;
  students: number;
  duration: string;
  lessons: number;
  price: number;
  category: string;
}

export function CourseCard({ course }: { course: CourseCardProps }) {
  return (
    <Card className="group overflow-hidden border-border/50 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-card h-full flex flex-col">
      <div className="relative aspect-video overflow-hidden">
        <Image
          src={course.thumbnail}
          alt={course.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-2 right-2">
          <Badge variant="secondary" className="backdrop-blur-md bg-background/80">
            {course.category}
          </Badge>
        </div>
      </div>
      <CardHeader className="p-4 pb-2">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1 text-amber-500">
            <Star className="h-4 w-4 fill-current" />
            <span className="text-sm font-medium">{course.rating}</span>
            <span className="text-xs text-muted-foreground">({course.students})</span>
          </div>
          <div className="text-lg font-bold text-primary">
            ${course.price}
          </div>
        </div>
        <h3 className="font-bold text-lg line-clamp-2 group-hover:text-primary transition-colors">
          <Link href={`/course/${course.id}`}>
            {course.title}
          </Link>
        </h3>
      </CardHeader>
      <CardContent className="p-4 pt-0 flex-1">
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {course.description}
        </p>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {course.duration}
          </div>
          <div className="flex items-center gap-1">
            <BookOpen className="h-3 w-3" />
            {course.lessons} Lessons
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-4 border-t border-border/50 flex items-center justify-between bg-muted/30">
        <div className="flex items-center gap-2">
          <Avatar className="h-6 w-6">
            <AvatarImage src={course.instructor.avatar} />
            <AvatarFallback>{course.instructor.name[0]}</AvatarFallback>
          </Avatar>
          <span className="text-xs font-medium">{course.instructor.name}</span>
        </div>
        <Button size="sm" variant="ghost" className="h-8 text-xs" asChild>
          <Link href={`/course/${course.id}`}>
            View Details
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
