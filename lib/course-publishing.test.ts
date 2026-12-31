import { describe, expect, it } from "vitest";
import { getCoursePublishBlockers } from "./course-publishing";

describe("getCoursePublishBlockers", () => {
  it("lists the required fields that block publishing", () => {
    const blockers = getCoursePublishBlockers({
      title: "  ",
      description: null,
      thumbnail: "",
      categoryId: null,
      outcomes: [],
      modules: [],
    });

    expect(blockers).toEqual([
      "Add a course title.",
      "Add a course description.",
      "Add a course thumbnail.",
      "Select a category.",
      "Add at least one learning outcome.",
      "Add at least one module.",
      "Add at least one lesson.",
    ]);
  });

  it("allows publishing when a course has required public content and at least one lesson", () => {
    const blockers = getCoursePublishBlockers({
      title: "Data Science Fundamentals",
      description: "Learn the foundations of practical data science.",
      thumbnail: "https://example.com/thumbnail.jpg",
      categoryId: "category-1",
      outcomes: ["Prepare a dataset"],
      modules: [
        {
          title: "Getting started",
          lessons: [{ title: "Welcome" }],
        },
      ],
    });

    expect(blockers).toEqual([]);
  });
});
