import { beforeEach, describe, expect, it, vi } from "vitest";

const findUnique = vi.fn();
const findFirst = vi.fn();

vi.mock("./db", () => ({
  prisma: {
    course: { findUnique },
    lesson: { findFirst },
  },
}));

describe("lms access helpers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects unapproved instructors before checking ownership", async () => {
    const { assertApprovedInstructorCourseOwner } = await import("./lms-access");

    await expect(
      assertApprovedInstructorCourseOwner("course-1", {
        id: "instructor-1",
        role: "INSTRUCTOR",
        isApproved: false,
      })
    ).resolves.toBeNull();

    expect(findUnique).not.toHaveBeenCalled();
  });

  it("allows an approved instructor to access only their own course", async () => {
    findUnique.mockResolvedValueOnce({ id: "course-1", instructorId: "instructor-1" });

    const { assertApprovedInstructorCourseOwner } = await import("./lms-access");

    await expect(
      assertApprovedInstructorCourseOwner("course-1", {
        id: "instructor-1",
        role: "INSTRUCTOR",
        isApproved: true,
      })
    ).resolves.toEqual({ id: "course-1", instructorId: "instructor-1" });

    expect(findUnique).toHaveBeenCalledWith({
      where: { id: "course-1", instructorId: "instructor-1" },
    });
  });

  it("does not expose locked lessons to unenrolled students", async () => {
    findFirst.mockResolvedValueOnce(null);

    const { findAccessibleLessonForUser } = await import("./lms-access");

    await expect(
      findAccessibleLessonForUser({
        courseId: "course-1",
        lessonId: "lesson-1",
        userId: "student-1",
      })
    ).resolves.toBeNull();

    expect(findFirst).toHaveBeenCalledWith({
      where: expect.objectContaining({
        id: "lesson-1",
        OR: expect.arrayContaining([
          expect.objectContaining({
            isFree: true,
            module: { course: { id: "course-1", published: true } },
          }),
          expect.objectContaining({
            module: {
              course: {
                id: "course-1",
                enrollments: { some: { userId: "student-1" } },
              },
            },
          }),
        ]),
      }),
    });
  });
});
