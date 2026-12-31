type PublishLesson = {
  title: string;
};

type PublishModule = {
  title: string;
  lessons: PublishLesson[];
};

type PublishCourse = {
  title: string;
  description: string | null;
  thumbnail: string | null;
  categoryId: string | null;
  outcomes: string[];
  modules: PublishModule[];
};

export function getCoursePublishBlockers(course: PublishCourse) {
  const blockers: string[] = [];

  if (!course.title.trim()) {
    blockers.push("Add a course title.");
  }

  if (!course.description?.trim()) {
    blockers.push("Add a course description.");
  }

  if (!course.thumbnail?.trim()) {
    blockers.push("Add a course thumbnail.");
  }

  if (!course.categoryId) {
    blockers.push("Select a category.");
  }

  if (course.outcomes.filter((outcome) => outcome.trim()).length === 0) {
    blockers.push("Add at least one learning outcome.");
  }

  if (course.modules.length === 0) {
    blockers.push("Add at least one module.");
  }

  if (!course.modules.some((courseModule) => courseModule.lessons.length > 0)) {
    blockers.push("Add at least one lesson.");
  }

  return blockers;
}
