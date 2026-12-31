import { describe, expect, it } from "vitest";
import { buildLessonNavigation, buildModulesWithProgress } from "./lesson-navigation";

const modules = [
  {
    id: "module-1",
    title: "Getting Started",
    lessons: [
      { id: "lesson-1", title: "Welcome", durationSeconds: 600 },
      { id: "lesson-2", title: "Setup", durationSeconds: 900 },
    ],
  },
  {
    id: "module-2",
    title: "Core Work",
    lessons: [{ id: "lesson-3", title: "Build", durationSeconds: 1_200 }],
  },
];

describe("lesson navigation helpers", () => {
  it("finds previous and next lessons around the active lesson", () => {
    expect(buildLessonNavigation(modules, "lesson-2")).toEqual({
      currentIndex: 1,
      previousLesson: { id: "lesson-1", title: "Welcome" },
      nextLesson: { id: "lesson-3", title: "Build" },
    });
  });

  it("projects completion state onto modules", () => {
    expect(buildModulesWithProgress(modules, new Set(["lesson-1"]))).toEqual([
      {
        id: "module-1",
        title: "Getting Started",
        lessons: [
          { id: "lesson-1", title: "Welcome", duration: "10m", isCompleted: true, isLocked: false },
          { id: "lesson-2", title: "Setup", duration: "15m", isCompleted: false, isLocked: false },
        ],
      },
      {
        id: "module-2",
        title: "Core Work",
        lessons: [
          { id: "lesson-3", title: "Build", duration: "20m", isCompleted: false, isLocked: false },
        ],
      },
    ]);
  });
});
