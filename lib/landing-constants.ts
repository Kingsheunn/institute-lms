import { Course, Instructor, NavLink } from './landing-types';

export const NAV_LINKS: NavLink[] = [
  { label: 'Courses', href: '/courses' },
  { label: 'Instructors', href: '#instructors' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export const INSTRUCTORS: Instructor[] = [
  {
    id: '1',
    name: 'Jonon Name',
    specialization: 'Data Science Lead',
    avatarUrl: 'https://picsum.photos/id/64/150/150',
  },
  {
    id: '2',
    name: 'Maniera Jamen',
    specialization: 'Senior Marketing Strategist',
    avatarUrl: 'https://picsum.photos/id/65/150/150',
  },
  {
    id: '3',
    name: 'Donria Momden',
    specialization: 'UX Design Professor',
    avatarUrl: 'https://picsum.photos/id/91/150/150',
  },
];

export const COURSES: Course[] = [
  {
    id: 'c1',
    title: 'Data Science Fundamentals',
    category: 'Data Science',
    instructor: {
        id: 'i1',
        name: 'Axtrnus Name',
        specialization: 'Data Scientist',
        avatarUrl: 'https://picsum.photos/id/64/50/50'
    },
    thumbnailUrl: 'https://picsum.photos/id/0/600/400',
  },
  {
    id: 'c2',
    title: 'Digital Marketing Strategy',
    category: 'Marketing',
    instructor: {
        id: 'i2',
        name: 'Axtrnus Name',
        specialization: 'Marketer',
        avatarUrl: 'https://picsum.photos/id/65/50/50'
    },
    thumbnailUrl: 'https://picsum.photos/id/3/600/400',
  },
  {
    id: 'c3',
    title: 'UX Design Principles',
    category: 'Design',
    instructor: {
        id: 'i3',
        name: 'Jonsia Monnden',
        specialization: 'Designer',
        avatarUrl: 'https://picsum.photos/id/91/50/50'
    },
    thumbnailUrl: 'https://picsum.photos/id/180/600/400',
  },
];
