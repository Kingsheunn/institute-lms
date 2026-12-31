import { beforeEach, describe, expect, it, vi } from "vitest";

const assertApprovedInstructorCourseOwner = vi.fn();
const findMany = vi.fn();
const update = vi.fn((args) => args);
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
      findMany,
      update,
    },
  },
}));

describe("module reorder route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    assertApprovedInstructorCourseOwner.mockResolvedValue({
      id: "course-1",
      instructorId: "instructor-1",
    });
    transaction.mockResolvedValue([]);
  });

  it("persists module order for an instructor-owned course", async () => {
    findMany.mockResolvedValueOnce([{ id: "module-2" }, { id: "module-1" }]);

    const { PATCH } = await import("./route");

    const response = await PATCH(
      new Request("http://localhost/api/courses/course-1/modules", {
        method: "PATCH",
        body: JSON.stringify({ moduleIds: ["module-2", "module-1"] }),
      }),
      { params: Promise.resolve({ courseId: "course-1" }) }
    );

    expect(response.status).toBe(200);
    expect(update).toHaveBeenNthCalledWith(1, {
      where: { id: "module-2" },
      data: { order: 1 },
    });
    expect(update).toHaveBeenNthCalledWith(2, {
      where: { id: "module-1" },
      data: { order: 2 },
    });
    expect(transaction).toHaveBeenCalledTimes(1);
  });

  it("rejects module IDs that do not all belong to the course", async () => {
    findMany.mockResolvedValueOnce([{ id: "module-2" }]);

    const { PATCH } = await import("./route");

    const response = await PATCH(
      new Request("http://localhost/api/courses/course-1/modules", {
        method: "PATCH",
        body: JSON.stringify({ moduleIds: ["module-2", "other-module"] }),
      }),
      { params: Promise.resolve({ courseId: "course-1" }) }
    );

    expect(response.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
    expect(transaction).not.toHaveBeenCalled();
  });
});
