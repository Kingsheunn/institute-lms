import React from 'react';
import Link from 'next/link';
import { Facebook, Twitter, Instagram, Youtube } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0f172a] text-slate-300 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div>
            <h4 className="text-white font-bold text-lg mb-6">Quick Links</h4>
            <ul className="space-y-3">
              <li><Link href="/courses" className="hover:text-white transition-colors">Courses</Link></li>
              <li><Link href="/#instructors" className="hover:text-white transition-colors">Instructors</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-bold text-lg mb-6">Instructors</h4>
            <ul className="space-y-3">
              <li><Link href="/signup?role=instructor" className="hover:text-white transition-colors">Become an Instructor</Link></li>
              <li><Link href="/instructor" className="hover:text-white transition-colors">Instructor Profile</Link></li>
            </ul>
          </div>

          <div>
             <h4 className="text-white font-bold text-lg mb-6">Support</h4>
             <p className="text-sm leading-6 text-slate-400">
              Help center, terms, and privacy pages are not published yet.
             </p>
          </div>

          <div>
            <h4 className="text-white font-bold text-lg mb-6">Social Media</h4>
            <div className="flex space-x-4">
              <span className="text-slate-500" aria-disabled="true"><Facebook size={20} /></span>
              <span className="text-slate-500" aria-disabled="true"><Instagram size={20} /></span>
              <span className="text-slate-500" aria-disabled="true"><Twitter size={20} /></span>
              <span className="text-slate-500" aria-disabled="true"><Youtube size={20} /></span>
            </div>
          </div>
        </div>
        
        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center text-sm">
          <p>&copy; 2024 INSTITUTE LMS. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
             <span className="text-slate-500" aria-disabled="true">Site Map pending</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
