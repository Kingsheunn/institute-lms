type OpenApiDocument = {
  openapi: "3.0.3";
  info: {
    title: string;
    version: string;
    description: string;
  };
  servers: Array<{
    url: string;
    description: string;
  }>;
  tags: Array<{
    name: string;
    description: string;
  }>;
  paths: Record<string, unknown>;
  components: {
    securitySchemes: Record<string, unknown>;
    schemas: Record<string, unknown>;
  };
};

const idParam = (name: string, description: string) => ({
  name,
  in: "path",
  required: true,
  description,
  schema: {
    type: "string",
  },
});

const jsonBody = (schema: unknown, required = true) => ({
  required,
  content: {
    "application/json": {
      schema,
    },
  },
});

const jsonResponse = (description: string, schema?: unknown) => ({
  description,
  ...(schema
    ? {
        content: {
          "application/json": {
            schema,
          },
        },
      }
    : {}),
});

const standardErrors = {
  "400": {
    description: "Invalid request.",
  },
  "401": {
    description: "Authentication is required.",
  },
  "403": {
    description: "The authenticated account is not allowed to perform this action.",
  },
  "404": {
    description: "The requested resource was not found.",
  },
  "500": {
    description: "Unexpected server error.",
  },
};

export const openApiDocument: OpenApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "INSTITUTE LMS API",
    version: "1.0.0",
    description:
      "Public and authenticated API surface for the INSTITUTE learning management system. Protected endpoints use the application's Better Auth session cookie.",
  },
  servers: [
    {
      url: "/",
      description: "Current deployment",
    },
  ],
  tags: [
    {
      name: "Courses",
      description: "Course catalog, instructor course management, and publishing workflows.",
    },
    {
      name: "Curriculum",
      description: "Instructor module, lesson, attachment, and progress APIs.",
    },
    {
      name: "Engagement",
      description: "Wishlist, reviews, comments, coupons, enrollment, and learner APIs.",
    },
    {
      name: "User",
      description: "Authenticated user profile and enrolled-course APIs.",
    },
    {
      name: "Admin",
      description: "Administrator-only user moderation APIs.",
    },
    {
      name: "Payments",
      description: "Stripe checkout and webhook integration points.",
    },
  ],
  paths: {
    "/api/courses": {
      get: {
        tags: ["Courses"],
        summary: "List published courses",
        parameters: [
          {
            name: "categoryId",
            in: "query",
            required: false,
            schema: {
              type: "string",
            },
          },
          {
            name: "title",
            in: "query",
            required: false,
            schema: {
              type: "string",
            },
          },
        ],
        responses: {
          "200": jsonResponse("Published courses.", {
            type: "array",
            items: {
              $ref: "#/components/schemas/Course",
            },
          }),
          "500": standardErrors["500"],
        },
      },
      post: {
        tags: ["Courses"],
        summary: "Create an instructor-owned course",
        security: [{ sessionCookie: [] }],
        requestBody: jsonBody({ $ref: "#/components/schemas/CourseCreateInput" }),
        responses: {
          "200": jsonResponse("Created course.", { $ref: "#/components/schemas/Course" }),
          ...standardErrors,
        },
      },
    },
    "/api/courses/{courseId}": {
      patch: {
        tags: ["Courses"],
        summary: "Update an instructor-owned course",
        security: [{ sessionCookie: [] }],
        parameters: [idParam("courseId", "Course ID.")],
        requestBody: jsonBody({ $ref: "#/components/schemas/CourseUpdateInput" }),
        responses: {
          "200": jsonResponse("Updated course.", { $ref: "#/components/schemas/Course" }),
          ...standardErrors,
        },
      },
      delete: {
        tags: ["Courses"],
        summary: "Delete an instructor-owned course",
        security: [{ sessionCookie: [] }],
        parameters: [idParam("courseId", "Course ID.")],
        responses: {
          "200": jsonResponse("Course deleted.", { $ref: "#/components/schemas/Success" }),
          ...standardErrors,
        },
      },
    },
    "/api/courses/{courseId}/modules": {
      post: {
        tags: ["Curriculum"],
        summary: "Create a module in an instructor-owned course",
        security: [{ sessionCookie: [] }],
        parameters: [idParam("courseId", "Course ID.")],
        requestBody: jsonBody({ $ref: "#/components/schemas/ModuleCreateInput" }),
        responses: {
          "200": jsonResponse("Created module.", { $ref: "#/components/schemas/Module" }),
          ...standardErrors,
        },
      },
      patch: {
        tags: ["Curriculum"],
        summary: "Persist module order for an instructor-owned course",
        security: [{ sessionCookie: [] }],
        parameters: [idParam("courseId", "Course ID.")],
        requestBody: jsonBody({ $ref: "#/components/schemas/ModuleReorderInput" }),
        responses: {
          "200": jsonResponse("Module order saved.", { $ref: "#/components/schemas/Success" }),
          ...standardErrors,
        },
      },
    },
    "/api/courses/{courseId}/modules/{moduleId}/lessons": {
      post: {
        tags: ["Curriculum"],
        summary: "Create a lesson in a module",
        security: [{ sessionCookie: [] }],
        parameters: [idParam("courseId", "Course ID."), idParam("moduleId", "Module ID.")],
        requestBody: jsonBody({ $ref: "#/components/schemas/LessonCreateInput" }),
        responses: {
          "200": jsonResponse("Created lesson.", { $ref: "#/components/schemas/Lesson" }),
          ...standardErrors,
        },
      },
      patch: {
        tags: ["Curriculum"],
        summary: "Persist lesson order inside a module",
        security: [{ sessionCookie: [] }],
        parameters: [idParam("courseId", "Course ID."), idParam("moduleId", "Module ID.")],
        requestBody: jsonBody({ $ref: "#/components/schemas/LessonReorderInput" }),
        responses: {
          "200": jsonResponse("Lesson order saved.", { $ref: "#/components/schemas/Success" }),
          ...standardErrors,
        },
      },
    },
    "/api/courses/{courseId}/lessons/{lessonId}": {
      patch: {
        tags: ["Curriculum"],
        summary: "Update lesson details",
        security: [{ sessionCookie: [] }],
        parameters: [idParam("courseId", "Course ID."), idParam("lessonId", "Lesson ID.")],
        requestBody: jsonBody({ $ref: "#/components/schemas/LessonUpdateInput" }),
        responses: {
          "200": jsonResponse("Updated lesson.", { $ref: "#/components/schemas/Lesson" }),
          ...standardErrors,
        },
      },
    },
    "/api/courses/{courseId}/lessons/{lessonId}/attachments": {
      get: {
        tags: ["Curriculum"],
        summary: "List lesson attachments available to the current visitor",
        parameters: [idParam("courseId", "Course ID."), idParam("lessonId", "Lesson ID.")],
        responses: {
          "200": jsonResponse("Lesson attachments.", {
            type: "array",
            items: {
              $ref: "#/components/schemas/Attachment",
            },
          }),
          "404": standardErrors["404"],
          "500": standardErrors["500"],
        },
      },
      post: {
        tags: ["Curriculum"],
        summary: "Create a lesson attachment",
        security: [{ sessionCookie: [] }],
        parameters: [idParam("courseId", "Course ID."), idParam("lessonId", "Lesson ID.")],
        requestBody: jsonBody({ $ref: "#/components/schemas/AttachmentCreateInput" }),
        responses: {
          "200": jsonResponse("Created attachment.", { $ref: "#/components/schemas/Attachment" }),
          ...standardErrors,
        },
      },
    },
    "/api/courses/{courseId}/lessons/{lessonId}/attachments/{attachmentId}": {
      delete: {
        tags: ["Curriculum"],
        summary: "Delete a lesson attachment",
        security: [{ sessionCookie: [] }],
        parameters: [
          idParam("courseId", "Course ID."),
          idParam("lessonId", "Lesson ID."),
          idParam("attachmentId", "Attachment ID."),
        ],
        responses: {
          "200": jsonResponse("Attachment deleted.", { $ref: "#/components/schemas/Success" }),
          ...standardErrors,
        },
      },
    },
    "/api/courses/{courseId}/lessons/{lessonId}/progress": {
      post: {
        tags: ["Curriculum"],
        summary: "Mark lesson progress for the authenticated learner",
        security: [{ sessionCookie: [] }],
        parameters: [idParam("courseId", "Course ID."), idParam("lessonId", "Lesson ID.")],
        requestBody: jsonBody({ $ref: "#/components/schemas/ProgressInput" }),
        responses: {
          "200": jsonResponse("Progress state.", { $ref: "#/components/schemas/Progress" }),
          ...standardErrors,
        },
      },
    },
    "/api/courses/{courseId}/enroll": {
      post: {
        tags: ["Engagement"],
        summary: "Enroll the current user in a free published course",
        security: [{ sessionCookie: [] }],
        parameters: [idParam("courseId", "Course ID.")],
        responses: {
          "200": jsonResponse("Enrollment result.", { $ref: "#/components/schemas/EnrollmentResult" }),
          ...standardErrors,
        },
      },
    },
    "/api/courses/{courseId}/wishlist": {
      get: {
        tags: ["Engagement"],
        summary: "Read current user's wishlist state for a course",
        security: [{ sessionCookie: [] }],
        parameters: [idParam("courseId", "Course ID.")],
        responses: {
          "200": jsonResponse("Wishlist state.", { $ref: "#/components/schemas/WishlistState" }),
          ...standardErrors,
        },
      },
      post: {
        tags: ["Engagement"],
        summary: "Toggle current user's wishlist state for a course",
        security: [{ sessionCookie: [] }],
        parameters: [idParam("courseId", "Course ID.")],
        responses: {
          "200": jsonResponse("Wishlist state.", { $ref: "#/components/schemas/WishlistState" }),
          ...standardErrors,
        },
      },
    },
    "/api/courses/{courseId}/reviews": {
      get: {
        tags: ["Engagement"],
        summary: "List reviews for a course",
        parameters: [idParam("courseId", "Course ID.")],
        responses: {
          "200": jsonResponse("Course reviews.", {
            type: "array",
            items: {
              $ref: "#/components/schemas/Review",
            },
          }),
          "500": standardErrors["500"],
        },
      },
      post: {
        tags: ["Engagement"],
        summary: "Create a course review",
        security: [{ sessionCookie: [] }],
        parameters: [idParam("courseId", "Course ID.")],
        requestBody: jsonBody({ $ref: "#/components/schemas/ReviewCreateInput" }),
        responses: {
          "200": jsonResponse("Created review.", { $ref: "#/components/schemas/Review" }),
          ...standardErrors,
        },
      },
    },
    "/api/lessons/{lessonId}/comments": {
      get: {
        tags: ["Engagement"],
        summary: "List comments for an accessible lesson",
        parameters: [idParam("lessonId", "Lesson ID.")],
        responses: {
          "200": jsonResponse("Lesson comments.", {
            type: "array",
            items: {
              $ref: "#/components/schemas/Comment",
            },
          }),
          "404": standardErrors["404"],
          "500": standardErrors["500"],
        },
      },
      post: {
        tags: ["Engagement"],
        summary: "Create a comment on an accessible lesson",
        security: [{ sessionCookie: [] }],
        parameters: [idParam("lessonId", "Lesson ID.")],
        requestBody: jsonBody({ $ref: "#/components/schemas/CommentCreateInput" }),
        responses: {
          "200": jsonResponse("Created comment.", { $ref: "#/components/schemas/Comment" }),
          ...standardErrors,
        },
      },
    },
    "/api/coupons/validate": {
      post: {
        tags: ["Engagement"],
        summary: "Validate a coupon for a course",
        requestBody: jsonBody({ $ref: "#/components/schemas/CouponValidateInput" }),
        responses: {
          "200": jsonResponse("Coupon validation result.", { $ref: "#/components/schemas/CouponValidation" }),
          "400": standardErrors["400"],
          "404": standardErrors["404"],
          "500": standardErrors["500"],
        },
      },
    },
    "/api/user/enrolled-courses": {
      get: {
        tags: ["User"],
        summary: "List courses enrolled by the current user",
        security: [{ sessionCookie: [] }],
        responses: {
          "200": jsonResponse("Current user's enrolled courses.", { $ref: "#/components/schemas/EnrolledCourses" }),
          ...standardErrors,
        },
      },
    },
    "/api/user/profile": {
      patch: {
        tags: ["User"],
        summary: "Update current user's profile",
        security: [{ sessionCookie: [] }],
        requestBody: jsonBody({ $ref: "#/components/schemas/ProfileUpdateInput" }),
        responses: {
          "200": jsonResponse("Updated profile.", { $ref: "#/components/schemas/ProfileUpdateResult" }),
          ...standardErrors,
        },
      },
    },
    "/api/admin/users/{userId}": {
      patch: {
        tags: ["Admin"],
        summary: "Update user role or instructor approval state",
        security: [{ sessionCookie: [] }],
        parameters: [idParam("userId", "User ID.")],
        requestBody: jsonBody({ $ref: "#/components/schemas/AdminUserUpdateInput" }),
        responses: {
          "200": jsonResponse("Updated user.", { $ref: "#/components/schemas/User" }),
          ...standardErrors,
        },
      },
      delete: {
        tags: ["Admin"],
        summary: "Delete a user",
        security: [{ sessionCookie: [] }],
        parameters: [idParam("userId", "User ID.")],
        responses: {
          "200": {
            description: "User deleted.",
          },
          ...standardErrors,
        },
      },
    },
    "/api/stripe/checkout": {
      post: {
        tags: ["Payments"],
        summary: "Create a Stripe Checkout session for a paid published course",
        security: [{ sessionCookie: [] }],
        requestBody: jsonBody({ $ref: "#/components/schemas/CheckoutInput" }),
        responses: {
          "200": jsonResponse("Checkout URL.", { $ref: "#/components/schemas/CheckoutSession" }),
          ...standardErrors,
        },
      },
    },
    "/api/webhook/stripe": {
      post: {
        tags: ["Payments"],
        summary: "Receive Stripe webhook events",
        description:
          "Stripe calls this endpoint with a raw request body and the Stripe-Signature header. It is not intended for browser clients.",
        parameters: [
          {
            name: "Stripe-Signature",
            in: "header",
            required: true,
            schema: {
              type: "string",
            },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                additionalProperties: true,
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Webhook accepted.",
          },
          "400": {
            description: "Invalid webhook signature.",
          },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      sessionCookie: {
        type: "apiKey",
        in: "cookie",
        name: "better-auth.session_token",
        description: "Better Auth session cookie set by the application sign-in flow.",
      },
    },
    schemas: {
      Success: {
        type: "object",
        properties: {
          success: {
            type: "boolean",
            example: true,
          },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string", nullable: true },
          email: { type: "string", format: "email" },
          image: { type: "string", nullable: true },
          role: { type: "string", enum: ["ADMIN", "INSTRUCTOR", "STUDENT"] },
          isApproved: { type: "boolean" },
        },
      },
      Course: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          description: { type: "string", nullable: true },
          price: { type: "number", nullable: true },
          salePrice: { type: "number", nullable: true },
          thumbnail: { type: "string", nullable: true },
          published: { type: "boolean" },
          language: { type: "string", nullable: true },
          level: { type: "string", nullable: true },
          outcomes: { type: "array", items: { type: "string" } },
          categoryId: { type: "string", nullable: true },
          instructorId: { type: "string" },
        },
      },
      CourseCreateInput: {
        type: "object",
        required: ["title"],
        additionalProperties: false,
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          price: { type: "number", minimum: 0 },
          salePrice: { type: "number", minimum: 0 },
          thumbnail: { type: "string" },
          published: { type: "boolean" },
          language: { type: "string" },
          level: { type: "string" },
          outcomes: { type: "array", items: { type: "string" } },
          isBestseller: { type: "boolean" },
          categoryId: { type: "string", nullable: true },
        },
      },
      CourseUpdateInput: {
        allOf: [{ $ref: "#/components/schemas/CourseCreateInput" }],
        description: "Any non-empty subset of course fields. Publishing validates readiness blockers server-side.",
      },
      Module: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          courseId: { type: "string" },
          order: { type: "integer" },
        },
      },
      ModuleCreateInput: {
        type: "object",
        required: ["title"],
        additionalProperties: false,
        properties: {
          title: { type: "string" },
        },
      },
      ModuleReorderInput: {
        type: "object",
        required: ["moduleIds"],
        additionalProperties: false,
        properties: {
          moduleIds: {
            type: "array",
            minItems: 1,
            items: { type: "string" },
          },
        },
      },
      Lesson: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          content: { type: "string", nullable: true },
          videoUrl: { type: "string", nullable: true },
          pdfUrl: { type: "string", nullable: true },
          durationSeconds: { type: "integer", nullable: true },
          isFree: { type: "boolean" },
          moduleId: { type: "string" },
          order: { type: "integer" },
        },
      },
      LessonCreateInput: {
        type: "object",
        required: ["title"],
        additionalProperties: false,
        properties: {
          title: { type: "string" },
        },
      },
      LessonUpdateInput: {
        type: "object",
        additionalProperties: false,
        minProperties: 1,
        properties: {
          title: { type: "string" },
          content: { type: "string", nullable: true },
          videoUrl: { type: "string", format: "uri", nullable: true },
          pdfUrl: { type: "string", format: "uri", nullable: true },
          durationSeconds: { type: "integer", minimum: 0 },
          isFree: { type: "boolean" },
        },
      },
      LessonReorderInput: {
        type: "object",
        required: ["lessonIds"],
        additionalProperties: false,
        properties: {
          lessonIds: {
            type: "array",
            minItems: 1,
            items: { type: "string" },
          },
        },
      },
      Attachment: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          url: { type: "string", format: "uri" },
          lessonId: { type: "string" },
        },
      },
      AttachmentCreateInput: {
        type: "object",
        required: ["name", "url"],
        additionalProperties: false,
        properties: {
          name: { type: "string" },
          url: { type: "string", format: "uri" },
        },
      },
      ProgressInput: {
        type: "object",
        required: ["isCompleted"],
        additionalProperties: false,
        properties: {
          isCompleted: { type: "boolean" },
        },
      },
      Progress: {
        type: "object",
        properties: {
          id: { type: "string" },
          userId: { type: "string" },
          lessonId: { type: "string" },
          completedAt: { type: "string", format: "date-time", nullable: true },
          completed: { type: "boolean" },
        },
      },
      EnrollmentResult: {
        type: "object",
        properties: {
          enrolled: { type: "boolean" },
          courseId: { type: "string" },
        },
      },
      WishlistState: {
        type: "object",
        properties: {
          wishlisted: { type: "boolean" },
        },
      },
      Review: {
        type: "object",
        properties: {
          id: { type: "string" },
          rating: { type: "integer", minimum: 1, maximum: 5 },
          comment: { type: "string", nullable: true },
          courseId: { type: "string" },
          userId: { type: "string" },
        },
      },
      ReviewCreateInput: {
        type: "object",
        required: ["rating"],
        additionalProperties: false,
        properties: {
          rating: { type: "integer", minimum: 1, maximum: 5 },
          comment: { type: "string" },
        },
      },
      Comment: {
        type: "object",
        properties: {
          id: { type: "string" },
          content: { type: "string" },
          lessonId: { type: "string" },
          parentId: { type: "string", nullable: true },
          user: {
            type: "object",
            properties: {
              name: { type: "string", nullable: true },
              image: { type: "string", nullable: true },
            },
          },
        },
      },
      CommentCreateInput: {
        type: "object",
        required: ["content"],
        additionalProperties: false,
        properties: {
          content: { type: "string" },
          parentId: { type: "string", nullable: true },
        },
      },
      CouponValidateInput: {
        type: "object",
        required: ["code", "courseId"],
        additionalProperties: false,
        properties: {
          code: { type: "string" },
          courseId: { type: "string" },
        },
      },
      CouponValidation: {
        type: "object",
        properties: {
          valid: { type: "boolean" },
          discount: { type: "number" },
          type: { type: "string" },
          couponId: { type: "string" },
        },
      },
      EnrolledCourses: {
        type: "object",
        properties: {
          courses: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                title: { type: "string" },
                thumbnail: { type: "string", nullable: true },
              },
            },
          },
        },
      },
      ProfileUpdateInput: {
        type: "object",
        additionalProperties: false,
        properties: {
          name: { type: "string" },
          image: { type: "string", nullable: true },
        },
      },
      ProfileUpdateResult: {
        type: "object",
        properties: {
          success: { type: "boolean" },
          user: { $ref: "#/components/schemas/User" },
        },
      },
      AdminUserUpdateInput: {
        type: "object",
        additionalProperties: false,
        properties: {
          role: { type: "string", enum: ["ADMIN", "INSTRUCTOR", "STUDENT"] },
          isApproved: { type: "boolean" },
        },
      },
      CheckoutInput: {
        type: "object",
        required: ["courseId"],
        additionalProperties: false,
        properties: {
          courseId: { type: "string" },
        },
      },
      CheckoutSession: {
        type: "object",
        properties: {
          url: { type: "string", format: "uri", nullable: true },
        },
      },
    },
  },
};
