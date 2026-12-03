import type { Course } from './types';
import catalog from './catalog.json'; // public syllabus only: titles, weeks, objectives. Notes and exercises load separately for enrolled students.

// Stable id for the main course. It keeps its original slug so links, enrolments and payments never break,
// even though the course is now titled "Web Development: Beginner to Professional".
export const MAIN_SLUG = 'full-stack-web-development';
export const formatNaira = (n: number) => '₦' + n.toLocaleString('en-NG');

export const courses: Course[] = [
  {
    id: 'c1', slug: MAIN_SLUG, type: 'main',
    title: catalog.title, tagline: catalog.tagline, description: catalog.description,
    category: 'Web Development', level: 'Beginner', price: 75000, duration: catalog.duration,
    rating: 4.9, reviews: 128, students: 640, instructor: 'Isreal Adebayo',
    learn: catalog.learn, requirements: catalog.requirements,
    modules: catalog.modules as unknown as Course['modules'],
  },
  ...[
    ['3d-animation-blender', '3D Animation and Design with Blender', '3D & Animation', 'Model, texture and animate your first 3D scenes.'],
    ['cybersecurity-fundamentals', 'Cybersecurity Fundamentals', 'Cybersecurity', 'Learn how attacks work and how to defend web apps and networks.'],
    ['ui-ux-design-figma', 'UI/UX Design with Figma', 'Design', 'Design clean interfaces and hand them off to developers.'],
    ['video-editing-motion', 'Video Editing and Motion Graphics', 'Creative', 'Cut, colour and animate videos for brands and social media.'],
  ].map(([slug, title, category, tagline], i): Course => ({
    id: `b${i + 1}`, slug, title, tagline, category, type: 'bonus', level: 'Beginner', price: 0,
    description: tagline + ' Bonus courses are included free for every Web Development student and open through a private link.',
    duration: 'Self-paced', rating: 4.7, reviews: 40 + i * 9, students: 210 + i * 35, instructor: 'Isrealight Tech Hub',
    bonusUrl: 'https://example.com/replace-with-your-link',
    learn: ['Follow the full course through the bonus link', 'Practise with guided projects'],
    requirements: ['Enrol in the Web Development course to unlock'], modules: [],
  })),
];

export const getCourse = (slug: string) => courses.find((c) => c.slug === slug);
export const mainCourse = courses[0];
export const bonusCourses = courses.filter((c) => c.type === 'bonus');
export const categories = Array.from(new Set(courses.map((c) => c.category)));

// Demo data for the admin screens until your API is connected
export const mockStudents = [
  { id: 's1', name: 'Tolu Adeyemi', email: 'tolu@example.com', joined: '2026-10-02', progress: 75 },
  { id: 's2', name: 'Chinedu Okafor', email: 'chinedu@example.com', joined: '2026-10-14', progress: 42 },
  { id: 's3', name: 'Amina Bello', email: 'amina@example.com', joined: '2026-11-01', progress: 100 },
  { id: 's4', name: 'David Ojo', email: 'david@example.com', joined: '2026-11-19', progress: 8 },
];
export const mockPayments = [
  { id: 'p1', student: 'Amina Bello', amount: 75000, date: '2026-11-01', status: 'success' },
  { id: 'p2', student: 'David Ojo', amount: 75000, date: '2026-11-19', status: 'success' },
  { id: 'p3', student: 'Chinedu Okafor', amount: 75000, date: '2026-10-14', status: 'success' },
  { id: 'p4', student: 'Grace Eze', amount: 75000, date: '2026-11-22', status: 'failed' },
];
