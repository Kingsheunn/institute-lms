import { beforeEach, describe, expect, it, vi } from "vitest";

const update = vi.fn();

vi.mock("@/lib/auth-utils", () => ({
  requireAdmin: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    user: { update, delete: vi.fn() },
  },
}));

describe("admin user route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects invalid admin update payloads without touching the database", async () => {
    const { PATCH } = await import("./route");

    const response = await PATCH(
      new Request("http://localhost/api/admin/users/user-1", {
        method: "PATCH",
        body: JSON.stringify({ role: "OWNER", isApproved: "yes" }),
      }),
      { params: Promise.resolve({ userId: "user-1" }) }
    );

    expect(response.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });
});
