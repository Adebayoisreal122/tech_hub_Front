import type { Course } from './types';

export const allLessons = (c: Course) => c.modules.flatMap((m) => m.lessons);

export function courseProgress(c: Course, completed: string[]) {
  const lessons = allLessons(c);
  const done = lessons.filter((l) => completed.includes(l.id)).length;
  return { done, total: lessons.length, pct: lessons.length ? Math.round((done / lessons.length) * 100) : 0 };
}

export const nextLesson = (c: Course, completed: string[]) => {
  const lessons = allLessons(c);
  return lessons.find((l) => !completed.includes(l.id)) ?? lessons[0];
};

export const certificateId = (slug: string, email: string) => {
  let h = 0;
  for (const ch of slug + email) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `ITH-${h.toString(36).toUpperCase().padStart(7, '0')}`;
};
