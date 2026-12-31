import { Header } from "@/components/landing/header";
import { Hero } from "@/components/landing/hero";
import { CourseCard } from "@/components/landing/course-card";
import { InstructorCard } from "@/components/landing/instructor-card";
import { Footer } from "@/components/landing/footer";
import { FadeInSection } from "@/components/landing/fade-in-section";
import { INSTRUCTORS } from "@/lib/landing-constants";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

async function getFeaturedCourses() {
  try {
    return await prisma.course.findMany({
      where: {
        published: true,
      },
      include: {
        category: true,
        instructor: true,
      },
      orderBy: [
        {
          isBestseller: "desc",
        },
        {
          createdAt: "desc",
        },
      ],
      take: 3,
    });
  } catch (error) {
    if (process.env.NODE_ENV === "production") {
      console.error("Failed to load featured courses", error);
    } else {
      console.warn("Featured courses unavailable; rendering homepage empty state.");
    }
    return [];
  }
}

export default async function Home() {
  const featuredCourses = await getFeaturedCourses();

  const courses = featuredCourses.map((course) => ({
    id: course.id,
    title: course.title,
    category: course.category?.name ?? "Uncategorized",
    thumbnailUrl: course.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
    instructor: {
      id: course.instructor.id,
      name: course.instructor.name ?? "Instructor",
      specialization: course.instructor.headline ?? "Instructor",
      avatarUrl: course.instructor.image || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&q=80",
    },
  }));

  return (
    <div className="min-h-screen bg-[#F8FAFC] transition-colors dark:bg-slate-950">
      <Header />
      
      <main>
        <Hero />

        {/* Featured Courses Section */}
        <section id="courses" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 dark:text-white">Featured Courses</h2>
              <p className="text-slate-600 max-w-2xl mx-auto dark:text-slate-300">
                Explore our top-rated courses designed by industry experts to help you master new skills.
              </p>
            </div>
          </FadeInSection>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map((course, index) => (
              <FadeInSection key={course.id} delay={index * 100}>
                <CourseCard course={course} />
              </FadeInSection>
            ))}
            {courses.length === 0 && (
              <div className="col-span-full rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Courses are being prepared</h3>
                <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-300">
                  Published courses will appear here as soon as instructors complete review.
                </p>
              </div>
            )}
          </div>
          
           {/* Pagination Dots (Visual Only as per design) */}
           <FadeInSection delay={300}>
             <div className="flex justify-center mt-12 space-x-2">
              <div className="w-8 h-1.5 bg-[#0f4c5c] rounded-full"></div>
              <div className="w-2 h-1.5 bg-slate-300 rounded-full dark:bg-slate-700"></div>
              <div className="w-2 h-1.5 bg-slate-300 rounded-full dark:bg-slate-700"></div>
             </div>
           </FadeInSection>
        </section>

        {/* Instructors Section */}
        <section id="instructors" className="py-20 bg-[#F1F5F9] transition-colors dark:bg-slate-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <FadeInSection>
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 dark:text-white">Meet Our Expert Instructors</h2>
                <p className="text-slate-600 max-w-2xl mx-auto dark:text-slate-300">
                  Learn from the best. Our instructors are industry leaders passionate about sharing their knowledge.
                </p>
              </div>
            </FadeInSection>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {INSTRUCTORS.map((instructor, index) => (
                <FadeInSection key={instructor.id} delay={index * 100}>
                  <InstructorCard instructor={instructor} />
                </FadeInSection>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
