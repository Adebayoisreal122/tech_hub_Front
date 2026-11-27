'use client';
import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import CourseCard from '@/components/CourseCard';
import { categories, courses } from '@/lib/data';

export default function CoursesPage() {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');

  const list = useMemo(() => courses.filter((c) =>
    (category === 'All' || c.category === category) &&
    (level === 'All' || c.level === level) &&
    (c.title + c.tagline).toLowerCase().includes(q.toLowerCase())), [q, category, level]);

  return (
    <div className="container-x py-12">
      <h1 className="text-4xl font-bold">All courses</h1>
      <p className="mt-2 text-navy-600">One main course, plus bonus courses you unlock after enrolling.</p>

      <div className="mt-8 flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-navy-300" />
          <input className="input pl-10" placeholder="Search courses" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search courses" />
        </div>
        <select className="input md:w-52" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
          <option>All</option>{categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="input md:w-44" value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Level">
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map((l) => <option key={l}>{l}</option>)}
        </select>
      </div>

      {list.length ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.map((c) => <CourseCard key={c.id} course={c} />)}</div>
      ) : (
        <p className="mt-16 text-center text-navy-500">No course matches that search. Clear a filter to see more.</p>
      )}
    </div>
  );
}
