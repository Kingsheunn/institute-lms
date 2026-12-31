type CourseVisibilityInput = {
  course: {
    published: boolean;
    instructorId: string;
  };
  user?: {
    id: string;
    role: string;
  } | null;
};

export function canViewCourseDetail({ course, user }: CourseVisibilityInput) {
  if (course.published) {
    return true;
  }

  if (!user) {
    return false;
  }

  return user.role === "ADMIN" || user.id === course.instructorId;
}
