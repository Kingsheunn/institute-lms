import { beforeEach, describe, expect, it, vi } from "vitest";

const findUnique = vi.fn();
const createCheckoutSession = vi.fn();

vi.mock("@/lib/auth-utils", () => ({
  requireUser: vi.fn(() => Promise.resolve({ id: "student-1", email: "student@example.com" })),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    course: { findUnique },
  },
}));

vi.mock("@/lib/stripe", () => ({
  stripe: {
    checkout: {
      sessions: {
        create: createCheckoutSession,
      },
    },
  },
}));

describe("stripe checkout route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.BETTER_AUTH_URL = "https://lms.example.com";
  });

  it("rejects unpublished courses without creating a Stripe session", async () => {
    findUnique.mockResolvedValueOnce({
      id: "course-1",
      title: "Draft Course",
      description: null,
      price: 25,
      published: false,
    });

    const { POST } = await import("./route");

    const response = await POST(
      new Request("http://localhost", {
        method: "POST",
        body: JSON.stringify({ courseId: "course-1" }),
      })
    );

    expect(response.status).toBe(404);
    expect(createCheckoutSession).not.toHaveBeenCalled();
  });
});
