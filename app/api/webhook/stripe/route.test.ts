import { beforeEach, describe, expect, it, vi } from "vitest";

const constructEvent = vi.fn();
const upsert = vi.fn();

vi.mock("next/headers", () => ({
  headers: vi.fn(() => Promise.resolve({ get: () => "stripe-signature" })),
}));

vi.mock("@/lib/stripe", () => ({
  stripe: {
    webhooks: {
      constructEvent,
    },
  },
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    enrollment: {
      create: vi.fn(),
      upsert,
    },
  },
}));

describe("stripe webhook route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
  });

  it("does not enroll users for unpaid checkout sessions", async () => {
    constructEvent.mockReturnValueOnce({
      type: "checkout.session.completed",
      data: {
        object: {
          payment_status: "unpaid",
          metadata: { courseId: "course-1", userId: "student-1" },
        },
      },
    });

    const { POST } = await import("./route");

    const response = await POST(new Request("http://localhost", { method: "POST", body: "{}" }));

    expect(response.status).toBe(200);
    expect(upsert).not.toHaveBeenCalled();
  });

  it("upserts enrollment for paid completed checkout sessions", async () => {
    constructEvent.mockReturnValueOnce({
      type: "checkout.session.completed",
      data: {
        object: {
          payment_status: "paid",
          metadata: { courseId: "course-1", userId: "student-1" },
        },
      },
    });

    const { POST } = await import("./route");

    const response = await POST(new Request("http://localhost", { method: "POST", body: "{}" }));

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
});
