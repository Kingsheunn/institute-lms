import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from './button';

export function Hero() {
  return (
    <div className="relative bg-slate-900 overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0">
        <Image
          className="w-full h-full object-cover"
          src="https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80"
          alt="Students learning"
          fill
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-slate-900/60 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 lg:py-40">
        <div className="max-w-3xl">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-tight mb-6">
            Shape the Future of Learning
          </h1>
          <p className="mt-4 text-xl text-slate-200 mb-10 leading-relaxed max-w-2xl">
            Join a vibrant community of students and expert instructors. Advance your skills, earn certificates, and unlock new opportunities in the digital age.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/signup">
              <Button variant="outlineWhite" className="text-lg px-8 py-3 font-semibold">
                Join as a Student
              </Button>
            </Link>
            <Link href="/signup?role=instructor">
              <Button className="bg-[#1e3a8a] hover:bg-[#172554] text-white border-2 border-transparent text-lg px-8 py-3">
                Become an Instructor
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
