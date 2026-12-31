"use client";

import { useMemo, useState } from "react";
import {
  CurriculumEditor,
  type Lesson,
  type Module,
} from "./curriculum-editor";
import { LessonEditor } from "./lesson-editor";

type CourseBuilderProps = {
  courseId: string;
  initialModules: Module[];
  isApproved: boolean;
};

function findFirstLesson(modules: Module[]) {
  return modules.flatMap((courseModule) => courseModule.lessons)[0] ?? null;
}

export function CourseBuilder({
  courseId,
  initialModules,
  isApproved,
}: CourseBuilderProps) {
  const [modules, setModules] = useState<Module[]>(initialModules);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(
    findFirstLesson(initialModules)?.id ?? null
  );

  const selectedLesson = useMemo(
    () =>
      modules
        .flatMap((courseModule) => courseModule.lessons)
        .find((lesson) => lesson.id === selectedLessonId) ?? null,
    [modules, selectedLessonId]
  );

  function handleSelectLesson(lesson: Lesson) {
    setSelectedLessonId(lesson.id);
  }

  function handleLessonUpdated(updatedLesson: Lesson) {
    setModules((currentModules) =>
      currentModules.map((courseModule) => ({
        ...courseModule,
        lessons: courseModule.lessons.map((lesson) =>
          lesson.id === updatedLesson.id ? updatedLesson : lesson
        ),
      }))
    );
    setSelectedLessonId(updatedLesson.id);
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <CurriculumEditor
          courseId={courseId}
          modules={modules}
          selectedLessonId={selectedLessonId}
          onModulesChange={setModules}
          onSelectLesson={handleSelectLesson}
          isApproved={isApproved}
        />
      </div>
      <div className="lg:col-span-1">
        <div className="sticky top-8">
          <div className="rounded-xl border border-border/50 bg-card p-6 shadow-sm">
            <h3 className="mb-4 font-bold">Lesson Details</h3>
            <LessonEditor
              courseId={courseId}
              lesson={selectedLesson}
              isApproved={isApproved}
              onLessonUpdated={handleLessonUpdated}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
