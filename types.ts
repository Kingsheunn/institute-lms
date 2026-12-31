export interface Instructor {
  id: string;
  name: string;
  specialization: string;
  avatarUrl: string;
}

export interface Course {
  id: string;
  title: string;
  category: string; // e.g., "Data Science", "Design"
  instructor: Instructor;
  thumbnailUrl: string;
}

export interface NavLink {
  label: string;
  href: string;
}
