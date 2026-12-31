import React from 'react';
import Image from 'next/image';
import { Instructor } from '../types';

interface InstructorCardProps {
  instructor: Instructor;
}

export const InstructorCard: React.FC<InstructorCardProps> = ({ instructor }) => {
  return (
    <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
      <div className="relative inline-block mb-4">
        <div className="w-24 h-24 rounded-full overflow-hidden mx-auto border-4 border-slate-50">
            <Image
            src={instructor.avatarUrl}
            alt={instructor.name}
            width={96}
            height={96}
            className="w-full h-full object-cover"
            />
        </div>
      </div>
      <h3 className="text-lg font-bold text-slate-900 mb-1">{instructor.name}</h3>
      <p className="text-sm text-slate-500 font-medium uppercase tracking-wide">{instructor.specialization}</p>
    </div>
  );
};
