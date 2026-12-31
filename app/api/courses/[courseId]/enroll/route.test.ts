import { beforeEach, describe, expect, it, vi } from "vitest";

const findUnique = vi.fn();
const upsert = vi.fn();

vi.mock("@/lib/auth-utils", () => ({
  requireUser: vi.fn(() => Promise.resolve({ id: "student-1" })),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    course: { findUnique },
    enrollment: {
      findUnique: vi.fn(),
      create: vi.fn(),
      upsert,
    },
  },
}));

describe("course enrollment route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("upserts free published course enrollment idempotently", async () => {
    findUnique.mockResolvedValueOnce({ id: "course-1", price: 0, published: true });
    upsert.mockResolvedValueOnce({ id: "enrollment-1" });

    const { POST } = await import("./route");

    const response = await POST(new Request("http://localhost"), {
      params: Promise.resolve({ courseId: "course-1" }),
    });

    expect(response.status).toBe(200);
    expect(upsert).toHaveBeenCalledWith({
      where: {
        userId_courseId: {
          userId: "student-1",
          courseId: "course-1",
        },
      },
      update: {},
      create: {
        userId: "student-1",
        courseId: "course-1",
      },
    });
  });

  it("does not enroll users into paid courses through the free enrollment route", async () => {
    findUnique.mockResolvedValueOnce({ id: "course-1", price: 25, published: true });

    const { POST } = await import("./route");

    const response = await POST(new Request("http://localhost"), {
      params: Promise.resolve({ courseId: "course-1" }),
    });

    expect(response.status).toBe(402);
    expect(upsert).not.toHaveBeenCalled();
  });
});
