import { beforeEach, describe, expect, it, vi } from "vitest";

const findFirst = vi.fn();
const update = vi.fn();

vi.mock("@/lib/auth-utils", () => ({
  requireInstructor: vi.fn(() =>
    Promise.resolve({ id: "instructor-1", role: "INSTRUCTOR", isApproved: true })
  ),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    lesson: { findFirst, update },
  },
}));

describe("lesson update route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("updates persisted lesson content for an instructor-owned course lesson", async () => {
    findFirst.mockResolvedValueOnce({
      id: "lesson-1",
      module: { course: { id: "course-1", instructorId: "instructor-1" } },
    });
    update.mockResolvedValueOnce({
      id: "lesson-1",
      title: "Intro to React",
      content: "Lesson notes",
      videoUrl: "https://example.com/video.mp4",
      pdfUrl: "https://example.com/slides.pdf",
      durationSeconds: 480,
      isFree: true,
    });

    const { PATCH } = await import("./route");

    const response = await PATCH(
      new Request("http://localhost/api/courses/course-1/lessons/lesson-1", {
        method: "PATCH",
        body: JSON.stringify({
          title: "Intro to React",
          content: "Lesson notes",
          videoUrl: "https://example.com/video.mp4",
          pdfUrl: "https://example.com/slides.pdf",
          durationSeconds: 480,
          isFree: true,
        }),
      }),
      { params: Promise.resolve({ courseId: "course-1", lessonId: "lesson-1" }) }
    );

    expect(response.status).toBe(200);
    expect(update).toHaveBeenCalledWith({
      where: { id: "lesson-1" },
      data: {
        title: "Intro to React",
        content: "Lesson notes",
        videoUrl: "https://example.com/video.mp4",
        pdfUrl: "https://example.com/slides.pdf",
        durationSeconds: 480,
        isFree: true,
      },
      include: {
        attachments: {
          orderBy: { createdAt: "asc" },
        },
      },
    });
  });

  it("rejects updates for lessons outside the instructor-owned course", async () => {
    findFirst.mockResolvedValueOnce(null);

    const { PATCH } = await import("./route");

    const response = await PATCH(
      new Request("http://localhost/api/courses/course-1/lessons/lesson-2", {
        method: "PATCH",
        body: JSON.stringify({ title: "Nope" }),
      }),
      { params: Promise.resolve({ courseId: "course-1", lessonId: "lesson-2" }) }
    );

    expect(response.status).toBe(404);
    expect(update).not.toHaveBeenCalled();
  });
});
