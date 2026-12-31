import { describe, expect, it, vi } from "vitest";

vi.mock("better-auth", () => ({
  betterAuth: vi.fn((config) => ({ config })),
}));

vi.mock("better-auth/adapters/prisma", () => ({
  prismaAdapter: vi.fn(() => "prisma-adapter"),
}));

vi.mock("./db", () => ({
  prisma: {},
}));

describe("auth configuration", () => {
  it("keeps role and instructor approval server-owned", async () => {
    const { authConfig } = await import("./auth");

    expect(authConfig.user.additionalFields.role.input).toBe(false);
    expect(authConfig.user.additionalFields.isApproved.input).toBe(false);
  });
});
