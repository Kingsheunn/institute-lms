import { formatDurationFromSeconds } from "./course-display";

type LessonInput = {
  id: string;
  title: string;
  durationSeconds?: number | null;
};

type ModuleInput = {
  id: string;
  title: string;
  lessons: LessonInput[];
};

export function buildLessonNavigation(modules: ModuleInput[], currentLessonId: string) {
  const lessons = modules.flatMap((courseModule) =>
    courseModule.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
    }))
  );
  const currentIndex = lessons.findIndex((lesson) => lesson.id === currentLessonId);

  return {
    currentIndex,
    previousLesson: currentIndex > 0 ? lessons[currentIndex - 1] : null,
    nextLesson:
      currentIndex >= 0 && currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null,
  };
}

export function buildModulesWithProgress(modules: ModuleInput[], completedLessonIds: Set<string>) {
  return modules.map((courseModule) => ({
    id: courseModule.id,
    title: courseModule.title,
    lessons: courseModule.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      isCompleted: completedLessonIds.has(lesson.id),
      isLocked: false,
      duration: formatDurationFromSeconds(lesson.durationSeconds ?? 0),
    })),
  }));
}
