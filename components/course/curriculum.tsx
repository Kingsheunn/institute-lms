import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { PlayCircle, Lock } from "lucide-react";

interface Lesson {
  id: string;
  title: string;
  isFree: boolean;
  duration?: string;
}

interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

interface CurriculumProps {
  modules: Module[];
  isEnrolled: boolean;
}

export function Curriculum({ modules, isEnrolled }: CurriculumProps) {
  return (
    <div className="bg-card rounded-xl border border-border/50 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-border/50">
        <h3 className="text-xl font-bold">Course Curriculum</h3>
        <p className="text-sm text-muted-foreground mt-1">
          {modules.reduce((acc, m) => acc + m.lessons.length, 0)} lessons • {modules.length} modules
        </p>
      </div>
      <Accordion type="single" collapsible className="w-full">
        {modules.map((module) => (
          <AccordionItem key={module.id} value={module.id} className="border-b border-border/50 last:border-0">
            <AccordionTrigger className="px-6 hover:bg-muted/30 hover:no-underline py-4">
              <span className="font-semibold text-left">{module.title}</span>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-4 pt-0">
              <div className="flex flex-col gap-1 mt-2">
                {module.lessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-lg transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-1.5 rounded-full ${lesson.isFree || isEnrolled ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                        {lesson.isFree || isEnrolled ? (
                          <PlayCircle className="h-4 w-4" />
                        ) : (
                          <Lock className="h-4 w-4" />
                        )}
                      </div>
                      <span className="text-sm font-medium group-hover:text-primary transition-colors">{lesson.title}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {lesson.isFree && !isEnrolled && (
                        <Badge variant="secondary" className="text-xs bg-secondary/50 text-secondary-foreground hover:bg-secondary/70">
                          Preview
                        </Badge>
                      )}
                      <span className="text-xs text-muted-foreground">{lesson.duration || "10:00"}</span>
                    </div>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
