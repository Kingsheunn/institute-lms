"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { useEffect, useState } from "react";
import { UserNav } from "@/components/user-nav";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ArrowLeft, ChevronDown, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";

interface EnrolledCourse {
  id: string;
  title: string;
  thumbnail: string | null;
}

interface UserData {
  id: string;
  name: string | null;
  email: string;
  image?: string | null;
  role?: string | null;
}

export function NavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const isLandingPage = pathname === "/";
  const [user, setUser] = useState<UserData | null>(null);
  const [enrolledCourses, setEnrolledCourses] = useState<EnrolledCourse[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch user data on component mount and when pathname changes
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const session = await authClient.getSession();
        if (session?.data?.user) {
          setUser(session.data.user as UserData);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Error fetching user session:", error);
        setUser(null);
      }
    };

    fetchUser();
  }, [pathname]);

  // Fetch enrolled courses for students
  useEffect(() => {
    if (user && user.role !== "INSTRUCTOR" && user.role !== "ADMIN") {
      queueMicrotask(() => setIsLoading(true));
      fetch("/api/user/enrolled-courses")
        .then((res) => res.json())
        .then((data) => {
          setEnrolledCourses(data.courses || []);
        })
        .catch((error) => {
          console.error("Error fetching enrolled courses:", error);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [user]);

  // If we are on the landing page, do not render this global navbar
  if (isLandingPage) {
    return null;
  }

  const isStudent = user && user.role !== "INSTRUCTOR" && user.role !== "ADMIN";

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center gap-4">
        {/* Back Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="h-9 w-9 p-0"
          aria-label="Go back"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>

        {/* INSTITUTE Logo */}
        <Link href="/" className="flex items-center">
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            INSTITUTE
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium flex-1">
          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className={cn(
                "transition-colors hover:text-foreground/80",
                pathname === "/admin" ? "text-foreground" : "text-foreground/60"
              )}
            >
              Admin
            </Link>
          )}
          {(user?.role === "INSTRUCTOR" || user?.role === "ADMIN") && (
            <Link
              href="/instructor/courses"
              className={cn(
                "transition-colors hover:text-foreground/80",
                pathname?.startsWith("/instructor")
                  ? "text-foreground"
                  : "text-foreground/60"
              )}
            >
              Instructor
            </Link>
          )}
          {user && user.role !== "INSTRUCTOR" && (
            <Link
              href="/dashboard"
              className={cn(
                "transition-colors hover:text-foreground/80",
                pathname === "/dashboard" ? "text-foreground" : "text-foreground/60"
              )}
            >
              Dashboard
            </Link>
          )}
          {/* Courses dropdown for students, simple link for others */}
          {user && isStudent ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className={cn(
                    "flex items-center gap-1 transition-colors hover:text-foreground/80",
                    pathname === "/courses" || pathname?.startsWith("/course/")
                      ? "text-foreground"
                      : "text-foreground/60"
                  )}
                >
                  Courses
                  <ChevronDown className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-64">
                {isLoading ? (
                  <div className="px-2 py-4 text-center text-sm text-muted-foreground">
                    Loading...
                  </div>
                ) : enrolledCourses.length === 0 ? (
                  <div className="px-2 py-4 text-center">
                    <BookOpen className="mx-auto h-8 w-8 text-muted-foreground/50 mb-2" />
                    <p className="text-sm text-muted-foreground">
                      You have no enrolled courses
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                      My Courses
                    </div>
                    {enrolledCourses.slice(0, 5).map((course) => (
                      <DropdownMenuItem key={course.id} asChild>
                        <Link
                          href={`/course/${course.id}`}
                          className="flex items-center gap-2"
                        >
                          {course.thumbnail ? (
                            <Image
                              src={course.thumbnail}
                              alt={course.title}
                              width={48}
                              height={32}
                              className="h-8 w-12 rounded object-cover"
                            />
                          ) : (
                            <div className="h-8 w-12 rounded bg-muted flex items-center justify-center">
                              <BookOpen className="h-4 w-4 text-muted-foreground" />
                            </div>
                          )}
                          <span className="truncate">{course.title}</span>
                        </Link>
                      </DropdownMenuItem>
                    ))}
                    {enrolledCourses.length > 5 && (
                      <DropdownMenuItem asChild>
                        <Link
                          href="/dashboard"
                          className="text-primary font-medium"
                        >
                          View all ({enrolledCourses.length})
                        </Link>
                      </DropdownMenuItem>
                    )}
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/courses" className="font-medium">
                    Browse All Courses
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : user ? (
            <Link
              href="/courses"
              className={cn(
                "transition-colors hover:text-foreground/80",
                pathname === "/courses" ? "text-foreground" : "text-foreground/60"
              )}
            >
              Courses
            </Link>
          ) : (
            <Link
              href="/courses"
              className={cn(
                "transition-colors hover:text-foreground/80",
                pathname === "/courses" ? "text-foreground" : "text-foreground/60"
              )}
            >
              Courses
            </Link>
          )}
        </nav>

        {/* Right side: Theme Toggle and User Nav */}
        <div className="flex items-center gap-4">
          <ModeToggle />
          {user && (
            <UserNav
              user={{
                name: user.name,
                email: user.email,
                image: user.image,
                role: user.role as "ADMIN" | "INSTRUCTOR" | "STUDENT",
              }}
            />
          )}
        </div>
      </div>
    </header>
  );
}
