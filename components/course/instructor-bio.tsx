import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Star, Users, PlayCircle } from "lucide-react";

interface InstructorProps {
  name: string;
  bio: string;
  avatar: string | null;
  headline: string;
  rating: number;
  students: number;
  courses: number;
}

export function InstructorBio({ instructor }: { instructor: InstructorProps }) {
  return (
    <div className="bg-card rounded-xl border border-border/50 shadow-sm p-6">
      <h3 className="text-xl font-bold mb-6">About the Instructor</h3>
      <div className="flex items-start gap-4">
        <Avatar className="h-16 w-16 border-2 border-background shadow-sm">
          {instructor.avatar ? <AvatarImage src={instructor.avatar} /> : null}
          <AvatarFallback>{instructor.name[0]}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h4 className="text-lg font-bold text-primary">{instructor.name}</h4>
          <p className="text-sm text-muted-foreground mb-4">{instructor.headline}</p>
          
          <div className="flex items-center gap-6 text-sm mb-4">
            <div className="flex items-center gap-1.5">
              <Star className="h-4 w-4 text-amber-500 fill-current" />
              <span className="font-medium">{instructor.rating} Rating</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">{instructor.students.toLocaleString()} Students</span>
            </div>
            <div className="flex items-center gap-1.5">
              <PlayCircle className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">{instructor.courses} Courses</span>
            </div>
          </div>
          
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">
            {instructor.bio}
          </p>
          
          <Button variant="outline" size="sm">View Profile</Button>
        </div>
      </div>
    </div>
  );
}
