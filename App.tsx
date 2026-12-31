import React from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { CourseCard } from './components/CourseCard';
import { InstructorCard } from './components/InstructorCard';
import { Footer } from './components/Footer';
import { FadeInSection } from './components/FadeInSection';
import { COURSES, INSTRUCTORS } from './constants';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Header />
      
      <main>
        <Hero />

        {/* Featured Courses Section */}
        <section id="courses" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Featured Courses</h2>
              <p className="text-slate-600 max-w-2xl mx-auto">
                Explore our top-rated courses designed by industry experts to help you master new skills.
              </p>
            </div>
          </FadeInSection>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {COURSES.map((course, index) => (
              <FadeInSection key={course.id} delay={index * 100}>
                <CourseCard course={course} />
              </FadeInSection>
            ))}
          </div>
          
           {/* Pagination Dots (Visual Only as per design) */}
           <FadeInSection delay={300}>
             <div className="flex justify-center mt-12 space-x-2">
              <div className="w-8 h-1.5 bg-[#0f4c5c] rounded-full"></div>
              <div className="w-2 h-1.5 bg-slate-300 rounded-full"></div>
              <div className="w-2 h-1.5 bg-slate-300 rounded-full"></div>
             </div>
           </FadeInSection>
        </section>

        {/* Instructors Section */}
        <section id="instructors" className="py-20 bg-[#F1F5F9]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <FadeInSection>
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Meet Our Expert Instructors</h2>
                <p className="text-slate-600 max-w-2xl mx-auto">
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
};

export default App;