type CourseFactsInput = {
  course: {
    category?: { name: string } | null;
    language?: string | null;
    level?: string | null;
    outcomes?: string[] | null;
    modules: { lessons: { durationSeconds?: number | null }[] }[];
    reviews?: { rating: number }[];
    enrollments?: { userId: string }[];
    instructor: {
      name: string | null;
      image?: string | null;
      headline?: string | null;
      bio?: string | null;
    };
  };
  instructorCourseCount: number;
};

export function formatDurationFromSeconds(totalSeconds: number) {
  if (totalSeconds <= 0) {
    return "Self-paced";
  }

  const totalMinutes = Math.round(totalSeconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes}m`;
  }

  if (minutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${minutes}m`;
}

export function buildCourseFacts({ course, instructorCourseCount }: CourseFactsInput) {
  const lessons = course.modules.flatMap((courseModule) => courseModule.lessons);
  const totalDurationSeconds = lessons.reduce(
    (total, lesson) => total + (lesson.durationSeconds ?? 0),
    0
  );
  const reviews = course.reviews ?? [];
  const averageRating =
    reviews.length === 0
      ? 0
      : Math.round(
          (reviews.reduce((total, review) => total + review.rating, 0) / reviews.length) * 10
        ) / 10;

  return {
    averageRating,
    categoryName: course.category?.name ?? "Uncategorized",
    durationLabel: formatDurationFromSeconds(totalDurationSeconds),
    instructorBio: course.instructor.bio ?? "",
    instructorCourseCount,
    instructorHeadline: course.instructor.headline ?? "Instructor",
    instructorImage: course.instructor.image ?? null,
    instructorName: course.instructor.name ?? "Instructor",
    language: course.language ?? "English",
    lessonCount: lessons.length,
    level: course.level ?? "All levels",
    moduleCount: course.modules.length,
    outcomes: course.outcomes ?? [],
    studentCount: course.enrollments?.length ?? 0,
  };
}
