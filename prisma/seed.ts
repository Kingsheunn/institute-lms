import { PrismaClient } from "@prisma/client";
import { auth } from "../lib/auth";

const prisma = new PrismaClient();

async function ensureAuthUser({
  email,
  password,
  name,
  role,
  isApproved,
  headline,
  bio,
  image,
}: {
  email: string;
  password: string;
  name: string;
  role: "ADMIN" | "INSTRUCTOR" | "STUDENT";
  isApproved: boolean;
  headline?: string;
  bio?: string;
  image?: string;
}) {
  const user = await prisma.user.findUnique({ where: { email } });
  let userId = user?.id;

  if (!userId) {
    const result = await auth.api.signUpEmail({
      body: {
        email,
        password,
        name,
      },
    });
    userId = result.user.id;
  }

  return prisma.user.update({
    where: { id: userId },
    data: {
      name,
      role,
      isApproved,
      headline,
      bio,
      image,
    },
  });
}

async function upsertCategory(name: string) {
  return prisma.category.upsert({
    where: { name },
    update: {},
    create: { name },
  });
}

async function upsertDemoCourse({
  title,
  description,
  thumbnail,
  price,
  salePrice,
  categoryId,
  instructorId,
  language,
  level,
  outcomes,
  isBestseller,
  modules,
}: {
  title: string;
  description: string;
  thumbnail: string;
  price: number;
  salePrice?: number;
  categoryId: string;
  instructorId: string;
  language: string;
  level: string;
  outcomes: string[];
  isBestseller: boolean;
  modules: {
    title: string;
    lessons: {
      title: string;
      content: string;
      durationSeconds: number;
      isFree?: boolean;
    }[];
  }[];
}) {
  const existingCourse = await prisma.course.findFirst({
    where: {
      title,
      instructorId,
    },
  });

  const course = existingCourse
    ? await prisma.course.update({
        where: { id: existingCourse.id },
        data: {
          description,
          thumbnail,
          price,
          salePrice,
          categoryId,
          published: true,
          language,
          level,
          outcomes,
          isBestseller,
        },
      })
    : await prisma.course.create({
        data: {
          title,
          description,
          thumbnail,
          price,
          salePrice,
          categoryId,
          instructorId,
          published: true,
          language,
          level,
          outcomes,
          isBestseller,
        },
      });

  await prisma.module.deleteMany({
    where: {
      courseId: course.id,
    },
  });

  for (const [moduleIndex, courseModule] of modules.entries()) {
    await prisma.module.create({
      data: {
        title: courseModule.title,
        order: moduleIndex + 1,
        courseId: course.id,
        lessons: {
          create: courseModule.lessons.map((lesson, lessonIndex) => ({
            title: lesson.title,
            content: lesson.content,
            durationSeconds: lesson.durationSeconds,
            isFree: lesson.isFree ?? false,
            order: lessonIndex + 1,
          })),
        },
      },
    });
  }

  return course;
}

async function main() {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const instructorPassword = process.env.SEED_INSTRUCTOR_PASSWORD;

  if (!adminPassword || !instructorPassword) {
    throw new Error("Set SEED_ADMIN_PASSWORD and SEED_INSTRUCTOR_PASSWORD before seeding.");
  }

  const admin = await ensureAuthUser({
    email: process.env.SEED_ADMIN_EMAIL || "admin@example.com",
    password: adminPassword,
    name: "Akinwale Seun",
    role: "ADMIN",
    isApproved: true,
    headline: "Platform Administrator",
    bio: "Owns platform operations, instructor approvals, and course quality review.",
  });

  const instructor = await ensureAuthUser({
    email: "instructor@institute.local",
    password: instructorPassword,
    name: "Ada Morgan",
    role: "INSTRUCTOR",
    isApproved: true,
    headline: "Senior Software Engineering Instructor",
    bio: "Ada teaches practical engineering through production-style projects, code reviews, and measurable learning outcomes.",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&q=80",
  });

  const categories = await Promise.all(
    [
      "Accounting",
      "Computer Science",
      "Engineering",
      "Filming",
      "Fitness",
      "Music",
      "Photography",
      "Design",
      "Marketing",
      "Data Science",
    ].map(upsertCategory)
  );

  const categoryByName = new Map(categories.map((category) => [category.name, category]));

  await upsertDemoCourse({
    title: "Full-Stack Web Development Bootcamp",
    description:
      "Build a production-style LMS feature set with Next.js, TypeScript, Prisma, authentication, payments, and deployment-ready testing.",
    thumbnail:
      "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80",
    price: 79,
    salePrice: 49,
    categoryId: categoryByName.get("Computer Science")!.id,
    instructorId: instructor.id,
    language: "English",
    level: "Intermediate",
    isBestseller: true,
    outcomes: [
      "Build secure Next.js routes with server-side authorization.",
      "Model relational LMS data with Prisma and PostgreSQL.",
      "Ship learner progress, enrollment, and course authoring flows.",
      "Verify product behavior with automated tests and browser QA.",
    ],
    modules: [
      {
        title: "Production Foundations",
        lessons: [
          {
            title: "Course overview and local setup",
            content: "Set up the project, inspect the architecture, and identify the core LMS flows.",
            durationSeconds: 900,
            isFree: true,
          },
          {
            title: "Auth and role boundaries",
            content: "Implement student, instructor, and admin boundaries with least privilege.",
            durationSeconds: 1_500,
          },
        ],
      },
      {
        title: "Learner Experience",
        lessons: [
          {
            title: "Enrollment and course access",
            content: "Connect catalog, checkout, and free enrollment behavior.",
            durationSeconds: 1_800,
          },
          {
            title: "Progress tracking",
            content: "Persist completion events and calculate dashboard progress.",
            durationSeconds: 1_500,
          },
        ],
      },
    ],
  });

  await upsertDemoCourse({
    title: "Data Science Fundamentals",
    description:
      "Learn the workflow of practical data analysis, from dataset cleanup to visual storytelling and model evaluation.",
    thumbnail:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    price: 59,
    categoryId: categoryByName.get("Data Science")!.id,
    instructorId: instructor.id,
    language: "English",
    level: "Beginner",
    isBestseller: false,
    outcomes: [
      "Clean and prepare tabular datasets for analysis.",
      "Create readable charts that answer business questions.",
      "Evaluate simple models without overclaiming results.",
    ],
    modules: [
      {
        title: "Data Analysis Basics",
        lessons: [
          {
            title: "How data projects are structured",
            content: "Understand the lifecycle of a small data analysis project.",
            durationSeconds: 1_200,
            isFree: true,
          },
          {
            title: "Cleaning messy data",
            content: "Handle missing values, inconsistent labels, and malformed rows.",
            durationSeconds: 1_800,
          },
        ],
      },
    ],
  });

  await upsertDemoCourse({
    title: "UX Design Principles",
    description:
      "Practice product critique, user-flow mapping, interaction patterns, and accessibility checks for modern web apps.",
    thumbnail:
      "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=1200&q=80",
    price: 39,
    categoryId: categoryByName.get("Design")!.id,
    instructorId: instructor.id,
    language: "English",
    level: "All levels",
    isBestseller: false,
    outcomes: [
      "Audit a product flow using evidence instead of taste alone.",
      "Design useful empty, loading, error, and success states.",
      "Apply accessibility checks to everyday UI decisions.",
    ],
    modules: [
      {
        title: "UX Audit Foundations",
        lessons: [
          {
            title: "Evidence-led product critique",
            content: "Capture screenshots, identify friction, and prioritize issues.",
            durationSeconds: 1_500,
            isFree: true,
          },
          {
            title: "Designing resilient states",
            content: "Make empty and error states help users recover.",
            durationSeconds: 1_500,
          },
        ],
      },
    ],
  });

  console.log("Seed complete", {
    admin: admin.email,
    instructor: instructor.email,
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
