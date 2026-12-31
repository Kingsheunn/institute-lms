import Image from "next/image";
import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen } from "lucide-react";

interface CourseCardProps {
  id: string;
  title: string;
  description: string | null;
  price: number | null;
  thumbnail: string | null;
  category?: string;
  modulesCount?: number;
}

export function CourseCard({
  id,
  title,
  description,
  price,
  thumbnail,
  modulesCount = 0,
}: CourseCardProps) {
  return (
    <Card className="overflow-hidden flex flex-col h-full hover:shadow-lg transition-shadow">
      <div className="aspect-video w-full bg-gray-200 dark:bg-gray-800 relative">
        {thumbnail ? (
          <Image
            src={thumbnail}
            alt={title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <BookOpen className="h-12 w-12" />
          </div>
        )}
      </div>
      <CardHeader>
        <CardTitle className="line-clamp-2">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-sm text-muted-foreground line-clamp-3">
          {description || "No description available."}
        </p>
        <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
          <BookOpen className="h-4 w-4" />
          <span>{modulesCount} Modules</span>
        </div>
      </CardContent>
      <CardFooter className="flex items-center justify-between">
        <div className="font-bold text-lg">
          {price ? `$${price}` : "Free"}
        </div>
        <Button asChild>
          <Link href={`/course/${id}`}>
            View Course
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
