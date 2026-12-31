import { prisma } from "./db";

export type LmsUser = {
  id: string;
  role: string;
  isApproved?: boolean | null;
};

export function isInstructorRole(user: LmsUser) {
  return user.role === "INSTRUCTOR" || user.role === "ADMIN";
}

export function isApprovedInstructor(user: LmsUser) {
  return user.role === "ADMIN" || (user.role === "INSTRUCTOR" && user.isApproved === true);
}

export async function assertApprovedInstructorCourseOwner(courseId: string, user: LmsUser) {
  if (!isInstructorRole(user) || !isApprovedInstructor(user)) {
    return null;
  }

  return prisma.course.findUnique({
    where: {
      id: courseId,
      instructorId: user.id,
    },
  });
}

export async function findAccessibleLessonForUser({
  courseId,
  lessonId,
  user,
  userId,
}: {
  courseId: string;
  lessonId: string;
  user?: LmsUser | null;
  userId?: string | null;
}) {
  const actorId = user?.id ?? userId ?? null;

  return prisma.lesson.findFirst({
    where: {
      id: lessonId,
      OR: [
        {
          isFree: true,
          module: {
            course: {
              id: courseId,
              published: true,
            },
          },
        },
        ...(actorId
          ? [
              {
                module: {
                  course: {
                    id: courseId,
                    enrollments: {
                      some: {
                        userId: actorId,
                      },
                    },
                  },
                },
              },
              {
                module: {
                  course: {
                    id: courseId,
                    instructorId: actorId,
                  },
                },
              },
            ]
          : []),
        ...(user?.role === "ADMIN"
          ? [
              {
                module: {
                  course: {
                    id: courseId,
                  },
                },
              },
            ]
          : []),
      ],
    },
  });
}

export async function findAccessibleLessonById({
  lessonId,
  user,
}: {
  lessonId: string;
  user?: LmsUser | null;
}) {
  return prisma.lesson.findFirst({
    where: {
      id: lessonId,
      OR: [
        {
          isFree: true,
          module: {
            course: {
              published: true,
            },
          },
        },
        ...(user
          ? [
              {
                module: {
                  course: {
                    enrollments: {
                      some: {
                        userId: user.id,
                      },
                    },
                  },
                },
              },
              {
                module: {
                  course: {
                    instructorId: user.id,
                  },
                },
              },
            ]
          : []),
        ...(user?.role === "ADMIN"
          ? [
              {
                id: lessonId,
              },
            ]
          : []),
      ],
    },
  });
}
