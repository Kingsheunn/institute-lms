import { beforeEach, describe, expect, it, vi } from "vitest";

const findMany = vi.fn();
const findAccessibleLessonForUser = vi.fn();

vi.mock("@/lib/auth-utils", () => ({
  getUser: vi.fn(() => Promise.resolve(null)),
  requireInstructor: vi.fn(),
}));

vi.mock("@/lib/lms-access", () => ({
  findAccessibleLessonForUser,
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    attachment: {
      create: vi.fn(),
      findMany,
    },
    lesson: {
      findFirst: vi.fn(),
    },
  },
}));

describe("lesson attachments route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not list attachments for inaccessible lessons", async () => {
    findAccessibleLessonForUser.mockResolvedValueOnce(null);

    const { GET } = await import("./route");

    const response = await GET(new Request("http://localhost"), {
      params: Promise.resolve({ courseId: "course-1", lessonId: "lesson-1" }),
    });

    expect(response.status).toBe(404);
    expect(findMany).not.toHaveBeenCalled();
  });
});
