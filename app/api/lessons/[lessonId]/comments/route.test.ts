import { beforeEach, describe, expect, it, vi } from "vitest";

const findMany = vi.fn();
const create = vi.fn();
const findAccessibleLessonById = vi.fn();

vi.mock("next/headers", () => ({
  headers: vi.fn(() => Promise.resolve({})),
}));

vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      getSession: vi.fn(() => Promise.resolve({ user: { id: "student-1" } })),
    },
  },
}));

vi.mock("@/lib/lms-access", () => ({
  findAccessibleLessonById,
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    comment: { findMany, create },
  },
}));

describe("lesson comments route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not list comments for inaccessible lessons", async () => {
    findAccessibleLessonById.mockResolvedValueOnce(null);

    const { GET } = await import("./route");

    const response = await GET(new Request("http://localhost"), {
      params: Promise.resolve({ lessonId: "lesson-1" }),
    });

    expect(response.status).toBe(404);
    expect(findMany).not.toHaveBeenCalled();
  });

  it("does not create comments for inaccessible lessons", async () => {
    findAccessibleLessonById.mockResolvedValueOnce(null);

    const { POST } = await import("./route");

    const response = await POST(
      new Request("http://localhost", {
        method: "POST",
        body: JSON.stringify({ content: "Great lesson" }),
      }),
      { params: Promise.resolve({ lessonId: "lesson-1" }) }
    );

    expect(response.status).toBe(404);
    expect(create).not.toHaveBeenCalled();
  });
});
