import { beforeEach, describe, expect, it, vi } from "vitest";

const update = vi.fn();
const findUnique = vi.fn();
const deleteCourse = vi.fn();
const assertApprovedInstructorCourseOwner = vi.fn();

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
    course: { delete: deleteCourse, findUnique, update },
  },
}));

describe("course update route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    assertApprovedInstructorCourseOwner.mockResolvedValue({
      id: "course-1",
      instructorId: "instructor-1",
    });
  });

  it("accepts persisted course-detail fields", async () => {
    update.mockResolvedValueOnce({ id: "course-1" });

    const { PATCH } = await import("./route");

    const response = await PATCH(
      new Request("http://localhost/api/courses/course-1", {
        method: "PATCH",
        body: JSON.stringify({
          language: "English",
          level: "Intermediate",
          outcomes: ["Build real LMS flows", "Audit course access"],
        }),
      }),
      { params: Promise.resolve({ courseId: "course-1" }) }
    );

    expect(response.status).toBe(200);
    expect(update).toHaveBeenCalledWith({
      where: { id: "course-1" },
      data: {
        language: "English",
        level: "Intermediate",
        outcomes: ["Build real LMS flows", "Audit course access"],
      },
    });
  });

  it("rejects publishing an incomplete course", async () => {
    findUnique.mockResolvedValueOnce({
      id: "course-1",
      title: "Draft",
      description: null,
      thumbnail: null,
      categoryId: null,
      outcomes: [],
      modules: [],
    });

    const { PATCH } = await import("./route");

    const response = await PATCH(
      new Request("http://localhost/api/courses/course-1", {
        method: "PATCH",
        body: JSON.stringify({ published: true }),
      }),
      { params: Promise.resolve({ courseId: "course-1" }) }
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "Course is not ready to publish",
      blockers: [
        "Add a course description.",
        "Add a course thumbnail.",
        "Select a category.",
        "Add at least one learning outcome.",
        "Add at least one module.",
        "Add at least one lesson.",
      ],
    });
    expect(update).not.toHaveBeenCalled();
  });

  it("deletes an instructor-owned course", async () => {
    deleteCourse.mockResolvedValueOnce({ id: "course-1" });

    const { DELETE } = await import("./route");

    const response = await DELETE(
      new Request("http://localhost/api/courses/course-1", {
        method: "DELETE",
      }),
      { params: Promise.resolve({ courseId: "course-1" }) }
    );

    expect(response.status).toBe(200);
    expect(deleteCourse).toHaveBeenCalledWith({
      where: { id: "course-1" },
    });
  });
});
