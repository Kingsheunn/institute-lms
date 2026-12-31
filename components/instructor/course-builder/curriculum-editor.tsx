"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2, Edit2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export interface LessonAttachment {
  id: string;
  name: string;
  url: string;
}

export interface Lesson {
  id: string;
  title: string;
  content: string | null;
  videoUrl: string | null;
  pdfUrl: string | null;
  durationSeconds: number;
  isFree: boolean;
  attachments: LessonAttachment[];
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

function SortableModule({
  module,
  id,
  onAddLesson,
  onMoveLesson,
  onSelectLesson,
  selectedLessonId,
  isSaving,
  isApproved,
}: {
  module: Module;
  id: string;
  onAddLesson: (moduleId: string, title: string) => Promise<void>;
  onMoveLesson: (moduleId: string, lessonId: string, direction: "up" | "down") => Promise<void>;
  onSelectLesson: (lesson: Lesson) => void;
  selectedLessonId: string | null;
  isSaving: boolean;
  isApproved: boolean;
}) {
  const [lessonTitle, setLessonTitle] = useState("");
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const submitLesson = async () => {
    if (!lessonTitle.trim()) {
      toast.error("Lesson title is required");
      return;
    }

    await onAddLesson(module.id, lessonTitle.trim());
    setLessonTitle("");
  };

  return (
    <div ref={setNodeRef} style={style} className="bg-card border border-border/50 rounded-lg mb-4 shadow-sm">
      <div className="flex items-center p-4 border-b border-border/50 bg-muted/30">
        <div {...attributes} {...listeners} className="cursor-grab mr-2 hover:bg-muted p-1 rounded">
          <GripVertical className="h-5 w-5 text-muted-foreground" />
        </div>
        <h3 className="font-semibold text-lg flex-1">{module.title}</h3>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-8 w-8" disabled>
            <Edit2 className="h-4 w-4" />
            <span className="sr-only">Edit module</span>
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" disabled>
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">Delete module</span>
          </Button>
        </div>
      </div>
      <div className="p-4 space-y-2">
        {module.lessons.length === 0 ? (
          <p className="ml-6 rounded-md border border-dashed p-3 text-sm text-muted-foreground">
            No lessons yet.
          </p>
        ) : (
          module.lessons.map((lesson, lessonIndex) => (
            <div
              key={lesson.id}
              className={`ml-6 flex items-center gap-2 rounded-md border p-2 transition-colors ${
                selectedLessonId === lesson.id
                  ? "border-primary bg-primary/5"
                  : "border-border/50 bg-background hover:bg-muted/50"
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectLesson(lesson)}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-sm p-1 text-left"
              >
                <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground cursor-grab" />
                <span className="truncate text-sm font-medium">{lesson.title}</span>
                <span className="ml-auto inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground">
                  <Edit2 className="h-3 w-3" />
                  <span className="sr-only">Edit lesson</span>
                </span>
              </button>
              <div className="flex items-center">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => onMoveLesson(module.id, lesson.id, "up")}
                  disabled={!isApproved || isSaving || lessonIndex === 0}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                  <span className="sr-only">Move lesson up</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => onMoveLesson(module.id, lesson.id, "down")}
                  disabled={!isApproved || isSaving || lessonIndex === module.lessons.length - 1}
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                  <span className="sr-only">Move lesson down</span>
                </Button>
              </div>
            </div>
          ))
        )}
        <div className="ml-6 flex gap-2">
          <Input
            value={lessonTitle}
            onChange={(event) => setLessonTitle(event.target.value)}
            placeholder="New lesson title"
            disabled={!isApproved || isSaving}
          />
          <Button variant="outline" size="sm" onClick={submitLesson} disabled={!isApproved || isSaving}>
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            <span className="sr-only">Add lesson</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

export function CurriculumEditor({
  courseId,
  modules,
  selectedLessonId,
  onModulesChange,
  onSelectLesson,
  isApproved,
}: {
  courseId: string;
  modules: Module[];
  selectedLessonId: string | null;
  onModulesChange: (modules: Module[]) => void;
  onSelectLesson: (lesson: Lesson) => void;
  isApproved: boolean;
}) {
  const [moduleTitle, setModuleTitle] = useState("");
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const router = useRouter();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = modules.findIndex((item) => item.id === active.id);
      const newIndex = modules.findIndex((item) => item.id === over.id);
      const nextModules = arrayMove(modules, oldIndex, newIndex);

      onModulesChange(nextModules);
      setSavingKey("module-order");
      try {
        const response = await fetch(`/api/courses/${courseId}/modules`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ moduleIds: nextModules.map((courseModule) => courseModule.id) }),
        });

        if (!response.ok) {
          throw new Error("Failed to reorder modules");
        }

        toast.success("Module order saved");
        router.refresh();
      } catch {
        onModulesChange(modules);
        toast.error("Could not save module order");
      } finally {
        setSavingKey(null);
      }
    }
  }

  async function moveLesson(moduleId: string, lessonId: string, direction: "up" | "down") {
    const moduleIndex = modules.findIndex((courseModule) => courseModule.id === moduleId);
    const courseModule = modules[moduleIndex];

    if (!courseModule) {
      return;
    }

    const currentIndex = courseModule.lessons.findIndex((lesson) => lesson.id === lessonId);
    const nextIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (currentIndex < 0 || nextIndex < 0 || nextIndex >= courseModule.lessons.length) {
      return;
    }

    const nextLessons = arrayMove(courseModule.lessons, currentIndex, nextIndex);
    const nextModules = modules.map((item) =>
      item.id === moduleId ? { ...item, lessons: nextLessons } : item
    );

    onModulesChange(nextModules);
    setSavingKey(`lesson-order-${moduleId}`);
    try {
      const response = await fetch(`/api/courses/${courseId}/modules/${moduleId}/lessons`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonIds: nextLessons.map((lesson) => lesson.id) }),
      });

      if (!response.ok) {
        throw new Error("Failed to reorder lessons");
      }

      toast.success("Lesson order saved");
      router.refresh();
    } catch {
      onModulesChange(modules);
      toast.error("Could not save lesson order");
    } finally {
      setSavingKey(null);
    }
  }

  async function addModule() {
    if (!isApproved) {
      toast.error("Account Pending Approval", {
        description: "You cannot create modules until your account is approved.",
      });
      return;
    }

    if (!moduleTitle.trim()) {
      toast.error("Module title is required");
      return;
    }

    setSavingKey("module");
    try {
      const response = await fetch(`/api/courses/${courseId}/modules`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: moduleTitle.trim() }),
      });

      if (!response.ok) {
        throw new Error("Failed to create module");
      }

      const createdModule = await response.json();
      onModulesChange([...modules, { ...createdModule, lessons: [] }]);
      setModuleTitle("");
      toast.success("Module added");
      router.refresh();
    } catch {
      toast.error("Could not add module");
    } finally {
      setSavingKey(null);
    }
  }

  async function addLesson(moduleId: string, title: string) {
    if (!isApproved) {
      toast.error("Account Pending Approval", {
        description: "You cannot create lessons until your account is approved.",
      });
      return;
    }

    setSavingKey(moduleId);
    try {
      const response = await fetch(`/api/courses/${courseId}/modules/${moduleId}/lessons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });

      if (!response.ok) {
        throw new Error("Failed to create lesson");
      }

      const createdLesson = await response.json();
      onModulesChange(
        modules.map((courseModule) =>
          courseModule.id === moduleId
            ? { ...courseModule, lessons: [...courseModule.lessons, createdLesson] }
            : courseModule
        )
      );
      onSelectLesson(createdLesson);
      toast.success("Lesson added");
      router.refresh();
    } catch {
      toast.error("Could not add lesson");
    } finally {
      setSavingKey(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-bold">Curriculum</h2>
        <div className="flex gap-2">
          <Input
            value={moduleTitle}
            onChange={(event) => setModuleTitle(event.target.value)}
            placeholder="New module title"
            disabled={!isApproved || savingKey === "module"}
          />
          <Button onClick={addModule} disabled={!isApproved || savingKey === "module"}>
            {savingKey === "module" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            <span className="sr-only">Add module</span>
          </Button>
        </div>
      </div>

      {modules.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
          Add your first module to start building this course.
        </div>
      ) : (
        <DndContext
          id="curriculum-dnd-context"
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={modules.map((module) => module.id)} strategy={verticalListSortingStrategy}>
            {modules.map((courseModule) => (
              <SortableModule
                key={courseModule.id}
                id={courseModule.id}
                module={courseModule}
                onAddLesson={addLesson}
                onMoveLesson={moveLesson}
                onSelectLesson={onSelectLesson}
                selectedLessonId={selectedLessonId}
                isSaving={savingKey === courseModule.id || savingKey === `lesson-order-${courseModule.id}`}
                isApproved={isApproved}
              />
            ))}
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
