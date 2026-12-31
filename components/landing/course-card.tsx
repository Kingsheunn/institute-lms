import React from 'react';
import Image from 'next/image';
import { Course } from '@/lib/landing-types';
import { Button } from './button';

interface CourseCardProps {
  course: Course;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col h-full group dark:border-slate-800 dark:bg-slate-900">
      <div className="relative h-48 overflow-hidden">
        <Image
          src={course.thumbnailUrl}
          alt={course.title}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
      </div>
      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-xl font-bold text-slate-900 mb-2 line-clamp-2 dark:text-white">
          {course.title}
        </h3>
        
        <div className="flex items-center mt-2 mb-6">
          <Image
            src={course.instructor.avatarUrl}
            alt={course.instructor.name}
            width={32}
            height={32}
            className="w-8 h-8 rounded-full border border-slate-200 mr-3 dark:border-slate-700"
          />
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
            {course.instructor.name}
          </span>
        </div>

        <div className="mt-auto">
          <Button href={`/course/${course.id}`} variant="teal" className="w-full text-sm py-2 bg-[#115e59] hover:bg-[#0f514d]">
            Learn More
          </Button>
        </div>
      </div>
    </div>
  );
};
