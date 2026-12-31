import { beforeEach, describe, expect, it, vi } from "vitest";

const upsert = vi.fn();
const deleteMany = vi.fn();
const findAccessibleLessonForUser = vi.fn();

vi.mock("@/lib/auth-utils", () => ({
  requireUser: vi.fn(() => Promise.resolve({ id: "student-1" })),
}));

vi.mock("@/lib/lms-access", () => ({
  findAccessibleLessonForUser,
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    progress: { upsert, deleteMany },
  },
}));

describe("lesson progress route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    findAccessibleLessonForUser.mockResolvedValue({ id: "lesson-1" });
  });

  it("deletes progress when marking a lesson incomplete", async () => {
    const { POST } = await import("./route");

    const response = await POST(
      new Request("http://localhost", {
        method: "POST",
        body: JSON.stringify({ isCompleted: false }),
      }),
      { params: Promise.resolve({ courseId: "course-1", lessonId: "lesson-1" }) }
    );

    expect(response.status).toBe(200);
    expect(deleteMany).toHaveBeenCalledWith({
      where: { userId: "student-1", lessonId: "lesson-1" },
    });
    expect(upsert).not.toHaveBeenCalled();
  });

  it("rejects progress writes for inaccessible lessons", async () => {
    findAccessibleLessonForUser.mockResolvedValueOnce(null);

    const { POST } = await import("./route");

    const response = await POST(
      new Request("http://localhost", {
        method: "POST",
        body: JSON.stringify({ isCompleted: true }),
      }),
      { params: Promise.resolve({ courseId: "course-1", lessonId: "lesson-1" }) }
    );

    expect(response.status).toBe(404);
    expect(upsert).not.toHaveBeenCalled();
    expect(deleteMany).not.toHaveBeenCalled();
  });
});
