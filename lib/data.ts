import type { Course } from './types';

export const MAIN_SLUG = 'full-stack-web-development';
export const formatNaira = (n: number) => '₦' + n.toLocaleString('en-NG');

const L = (id: string, title: string, duration: string, free = false) => ({ id, title, duration, free });

export const courses: Course[] = [
  {
    id: 'c1', slug: MAIN_SLUG, type: 'main',
    title: 'Full-Stack Web Development',
    tagline: 'From your first HTML page to a deployed React, Next.js and Node.js application.',
    description: 'A complete, project-based path to becoming a job-ready web developer. You will build real applications with the same tools used by professional teams, and finish with a portfolio and a verified certificate.',
    category: 'Web Development', level: 'Beginner', price: 75000, duration: '24 hours',
    rating: 4.9, reviews: 128, students: 640, instructor: 'Isreal Adebayo',
    learn: [
      'Build responsive websites with HTML, CSS and Tailwind CSS',
      'Write modern JavaScript and TypeScript with confidence',
      'Create fast front ends with React and Next.js',
      'Design REST APIs with Node.js, Express and MongoDB',
      'Add login, payments and admin dashboards to an app',
      'Deploy your projects and present them in a portfolio',
    ],
    requirements: ['A laptop or desktop computer', 'Internet access', 'No coding experience needed'],
    modules: [
      { id: 'm1', title: 'Foundations', lessons: [L('l1', 'How the web works', '12 min', true), L('l2', 'HTML essentials', '28 min', true), L('l3', 'CSS, Flexbox and Grid', '35 min')] },
      { id: 'm2', title: 'JavaScript and TypeScript', lessons: [L('l4', 'JavaScript fundamentals', '42 min'), L('l5', 'The DOM and async code', '38 min'), L('l6', 'TypeScript basics', '30 min')] },
      { id: 'm3', title: 'React and Next.js', lessons: [L('l7', 'Components, props and hooks', '45 min'), L('l8', 'Next.js App Router', '40 min'), L('l9', 'Styling with Tailwind CSS', '33 min')] },
      { id: 'm4', title: 'Backend and deployment', lessons: [L('l10', 'Node.js and Express APIs', '44 min'), L('l11', 'MongoDB and authentication', '47 min'), L('l12', 'Deploying to production', '26 min')] },
    ],
  },
  ...[
    ['3d-animation-blender', '3D Animation and Design with Blender', '3D & Animation', 'Model, texture and animate your first 3D scenes.'],
    ['cybersecurity-fundamentals', 'Cybersecurity Fundamentals', 'Cybersecurity', 'Learn how attacks work and how to defend web apps and networks.'],
    ['ui-ux-design-figma', 'UI/UX Design with Figma', 'Design', 'Design clean interfaces and hand them off to developers.'],
    ['video-editing-motion', 'Video Editing and Motion Graphics', 'Creative', 'Cut, colour and animate videos for brands and social media.'],
  ].map(([slug, title, category, tagline], i): Course => ({
    id: `b${i + 1}`, slug, title, tagline, category, type: 'bonus', level: 'Beginner', price: 0,
    description: tagline + ' Bonus courses are included free for every Full-Stack Web Development student and open through a private link.',
    duration: 'Self-paced', rating: 4.7, reviews: 40 + i * 9, students: 210 + i * 35, instructor: 'Isrealight Tech Hub',
    bonusUrl: 'https://example.com/replace-with-your-link',
    learn: ['Follow the full course through the bonus link', 'Practise with guided projects'],
    requirements: ['Enrol in Full-Stack Web Development to unlock'], modules: [],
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
