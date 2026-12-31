"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { CheckCircle, PlayCircle, Lock } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface Lesson {
  id: string;
  title: string;
  isCompleted: boolean;
  isLocked: boolean;
  duration: string;
}

interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

interface LessonSidebarProps {
  courseId: string;
  modules: Module[];
  currentLessonId: string;
}

export function LessonSidebar({ courseId, modules, currentLessonId }: LessonSidebarProps) {
  return (
    <div className="flex flex-col h-full border-l border-border/50 bg-card/50 backdrop-blur-sm">
      <div className="p-4 border-b border-border/50">
        <h3 className="font-bold text-lg">Course Content</h3>
        <p className="text-xs text-muted-foreground mt-1">
          {modules.reduce((acc, m) => acc + m.lessons.filter(l => l.isCompleted).length, 0)} / {modules.reduce((acc, m) => acc + m.lessons.length, 0)} lessons completed
        </p>
      </div>
      <ScrollArea className="flex-1">
        <Accordion type="multiple" defaultValue={modules.map(m => m.id)} className="w-full">
          {modules.map((module) => (
            <AccordionItem key={module.id} value={module.id} className="border-b border-border/50">
              <AccordionTrigger className="px-4 py-3 hover:bg-muted/50 hover:no-underline">
                <span className="text-sm font-semibold text-left">{module.title}</span>
              </AccordionTrigger>
              <AccordionContent className="pb-0">
                <div className="flex flex-col">
                  {module.lessons.map((lesson) => {
                    const isActive = lesson.id === currentLessonId;
                    return (
                      <Link
                        key={lesson.id}
                        href={lesson.isLocked ? "#" : `/learn/${courseId}/${lesson.id}`}
                        className={cn(
                          "flex items-center gap-3 px-4 py-3 text-sm transition-colors border-l-2",
                          isActive 
                            ? "bg-primary/5 border-primary text-primary font-medium" 
                            : "border-transparent hover:bg-muted/50 text-muted-foreground hover:text-foreground",
                          lesson.isLocked && "opacity-50 cursor-not-allowed hover:bg-transparent"
                        )}
                      >
                        {lesson.isCompleted ? (
                          <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                        ) : lesson.isLocked ? (
                          <Lock className="h-4 w-4 shrink-0" />
                        ) : (
                          <PlayCircle className={cn("h-4 w-4 shrink-0", isActive && "fill-current")} />
                        )}
                        <span className="line-clamp-1">{lesson.title}</span>
                        <span className="ml-auto text-xs opacity-70">{lesson.duration}</span>
                      </Link>
                    );
                  })}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </ScrollArea>
    </div>
  );
}
