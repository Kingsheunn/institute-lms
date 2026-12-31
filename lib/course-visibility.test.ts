import { describe, expect, it } from "vitest";
import { canViewCourseDetail } from "./course-visibility";

describe("course detail visibility", () => {
  it("allows anyone to view published courses", () => {
    expect(
      canViewCourseDetail({
        course: { published: true, instructorId: "instructor-1" },
        user: null,
      })
    ).toBe(true);
  });

  it("does not allow anonymous users to view draft courses", () => {
    expect(
      canViewCourseDetail({
        course: { published: false, instructorId: "instructor-1" },
        user: null,
      })
    ).toBe(false);
  });

  it("allows a course owner or admin to preview draft courses", () => {
    expect(
      canViewCourseDetail({
        course: { published: false, instructorId: "instructor-1" },
        user: { id: "instructor-1", role: "INSTRUCTOR" },
      })
    ).toBe(true);

    expect(
      canViewCourseDetail({
        course: { published: false, instructorId: "instructor-1" },
        user: { id: "admin-1", role: "ADMIN" },
      })
    ).toBe(true);
  });

  it("does not allow unrelated users to preview draft courses", () => {
    expect(
      canViewCourseDetail({
        course: { published: false, instructorId: "instructor-1" },
        user: { id: "student-1", role: "STUDENT" },
      })
    ).toBe(false);
  });
});
