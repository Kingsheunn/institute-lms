import { describe, expect, it } from "vitest";
import { buildCourseFacts, formatDurationFromSeconds } from "./course-display";

describe("course display helpers", () => {
  it("formats lesson duration totals for course surfaces", () => {
    expect(formatDurationFromSeconds(0)).toBe("Self-paced");
    expect(formatDurationFromSeconds(45 * 60)).toBe("45m");
    expect(formatDurationFromSeconds(3_900)).toBe("1h 5m");
  });

  it("builds course facts from persisted course data", () => {
    const facts = buildCourseFacts({
      course: {
        category: { name: "Computer Science" },
        language: "English",
        level: "Intermediate",
        outcomes: ["Build accessible dashboards", "Ship tested LMS features"],
        modules: [
          {
            lessons: [
              { durationSeconds: 1_200 },
              { durationSeconds: 1_800 },
            ],
          },
          {
            lessons: [{ durationSeconds: 900 }],
          },
        ],
        reviews: [{ rating: 5 }, { rating: 4 }, { rating: 3 }],
        enrollments: [{ userId: "student-1" }, { userId: "student-2" }],
        instructor: {
          name: "Ada Lovelace",
          image: null,
          headline: "Principal Instructor",
          bio: "Teaches practical software engineering.",
        },
      },
      instructorCourseCount: 4,
    });

    expect(facts).toEqual({
      averageRating: 4,
      categoryName: "Computer Science",
      durationLabel: "1h 5m",
      instructorBio: "Teaches practical software engineering.",
      instructorCourseCount: 4,
      instructorHeadline: "Principal Instructor",
      instructorImage: null,
      instructorName: "Ada Lovelace",
      language: "English",
      lessonCount: 3,
      level: "Intermediate",
      moduleCount: 2,
      outcomes: ["Build accessible dashboards", "Ship tested LMS features"],
      studentCount: 2,
    });
  });
});
