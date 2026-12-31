import React from 'react';
import Image from 'next/image';
import { Instructor } from '@/lib/landing-types';

interface InstructorCardProps {
  instructor: Instructor;
}

export const InstructorCard: React.FC<InstructorCardProps> = ({ instructor }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 text-center hover:shadow-lg transition-all duration-300 dark:border-slate-800 dark:bg-slate-950">
      <Image
        src={instructor.avatarUrl}
        alt={instructor.name}
        width={96}
        height={96}
        className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-slate-100 dark:border-slate-800"
      />
      <h3 className="text-xl font-bold text-slate-900 mb-2 dark:text-white">{instructor.name}</h3>
      <p className="text-slate-600 dark:text-slate-300">{instructor.specialization}</p>
    </div>
  );
};
