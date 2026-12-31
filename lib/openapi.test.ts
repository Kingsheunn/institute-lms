import { describe, expect, it } from "vitest";
import { openApiDocument } from "./openapi";

describe("openApiDocument", () => {
  it("documents the public docs surface and key LMS API groups", () => {
    expect(openApiDocument.openapi).toBe("3.0.3");
    expect(openApiDocument.paths["/api/courses"]).toBeDefined();
    expect(openApiDocument.paths["/api/courses/{courseId}/modules"]).toBeDefined();
    expect(openApiDocument.paths["/api/courses/{courseId}/modules/{moduleId}/lessons"]).toBeDefined();
    expect(openApiDocument.paths["/api/user/profile"]).toBeDefined();
    expect(openApiDocument.paths["/api/admin/users/{userId}"]).toBeDefined();
    expect(openApiDocument.paths["/api/stripe/checkout"]).toBeDefined();
  });

  it("marks protected mutation endpoints with session-cookie security", () => {
    const coursesPath = openApiDocument.paths["/api/courses"] as {
      post: { security?: unknown };
    };
    const profilePath = openApiDocument.paths["/api/user/profile"] as {
      patch: { security?: unknown };
    };
    const adminPath = openApiDocument.paths["/api/admin/users/{userId}"] as {
      delete: { security?: unknown };
    };

    expect(coursesPath.post.security).toEqual([{ sessionCookie: [] }]);
    expect(profilePath.patch.security).toEqual([{ sessionCookie: [] }]);
    expect(adminPath.delete.security).toEqual([{ sessionCookie: [] }]);
  });

  it("keeps the session cookie scheme available to Swagger UI", () => {
    expect(openApiDocument.components.securitySchemes.sessionCookie).toEqual(
      expect.objectContaining({
        type: "apiKey",
        in: "cookie",
      })
    );
  });
});
