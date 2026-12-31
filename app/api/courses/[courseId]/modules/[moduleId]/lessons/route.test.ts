import { beforeEach, describe, expect, it, vi } from "vitest";

const assertApprovedInstructorCourseOwner = vi.fn();
const findModuleFirst = vi.fn();
const findLessonMany = vi.fn();
const updateLesson = vi.fn((args) => args);
const transaction = vi.fn();

vi.mock("@/lib/auth-utils", () => ({
  requireInstructor: vi.fn(() =>
    Promise.resolve({ id: "instructor-1", role: "INSTRUCTOR", isApproved: true })
  ),
}));

vi.mock("@/lib/lms-access", () => ({
  assertApprovedInstructorCourseOwner,
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    $transaction: transaction,
    module: {
      findFirst: findModuleFirst,
    },
    lesson: {
      findMany: findLessonMany,
      update: updateLesson,
    },
  },
}));

describe("lesson reorder route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    assertApprovedInstructorCourseOwner.mockResolvedValue({
      id: "course-1",
      instructorId: "instructor-1",
    });
    findModuleFirst.mockResolvedValue({ id: "module-1", courseId: "course-1" });
    transaction.mockResolvedValue([]);
  });

  it("persists lesson order within a course module", async () => {
    findLessonMany.mockResolvedValueOnce([{ id: "lesson-2" }, { id: "lesson-1" }]);

    const { PATCH } = await import("./route");

    const response = await PATCH(
      new Request("http://localhost/api/courses/course-1/modules/module-1/lessons", {
        method: "PATCH",
        body: JSON.stringify({ lessonIds: ["lesson-2", "lesson-1"] }),
      }),
      { params: Promise.resolve({ courseId: "course-1", moduleId: "module-1" }) }
    );

    expect(response.status).toBe(200);
    expect(updateLesson).toHaveBeenNthCalledWith(1, {
      where: { id: "lesson-2" },
      data: { order: 1 },
    });
    expect(updateLesson).toHaveBeenNthCalledWith(2, {
      where: { id: "lesson-1" },
      data: { order: 2 },
    });
    expect(transaction).toHaveBeenCalledTimes(1);
  });

  it("rejects lesson IDs outside the module", async () => {
    findLessonMany.mockResolvedValueOnce([{ id: "lesson-2" }]);

    const { PATCH } = await import("./route");

    const response = await PATCH(
      new Request("http://localhost/api/courses/course-1/modules/module-1/lessons", {
        method: "PATCH",
        body: JSON.stringify({ lessonIds: ["lesson-2", "other-lesson"] }),
      }),
      { params: Promise.resolve({ courseId: "course-1", moduleId: "module-1" }) }
    );

    expect(response.status).toBe(400);
    expect(updateLesson).not.toHaveBeenCalled();
    expect(transaction).not.toHaveBeenCalled();
  });
});
