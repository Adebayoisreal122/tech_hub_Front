'use client';
import Link from 'next/link';
import ProgressBar from '@/components/ProgressBar';
import CategoryIcon from '@/components/CategoryIcon';
import { courses } from '@/lib/data';
import { courseProgress } from '@/lib/progress';
import { useApp } from '@/lib/app-context';

export default function MyCourses() {
  const { enrolled, completed } = useApp();
  const mine = courses.filter((c) => c.type === 'main' && enrolled.includes(c.slug));
  if (!mine.length) return <p className="text-navy-500">You have not enrolled yet. <Link href="/courses" className="font-semibold text-brand-600">Browse courses</Link></p>;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {mine.map((c) => {
        const p = courseProgress(c, completed);
        return (
          <div key={c.id} className="card p-6">
            <div className="flex items-center gap-4">
              <span className="grid h-14 w-14 place-items-center rounded-xl bg-navy-800"><CategoryIcon category={c.category} className="h-7 w-7 text-brand-400" /></span>
              <div><h2 className="font-bold">{c.title}</h2><p className="text-sm text-navy-500">{p.done} of {p.total} lessons</p></div>
            </div>
            <div className="mt-5"><ProgressBar value={p.pct} /></div>
            <Link href={`/learn/${c.slug}`} className="btn-primary mt-5 w-full">{p.pct === 100 ? 'Review course' : p.done ? 'Continue learning' : 'Start course'}</Link>
          </div>
        );
      })}
    </div>
  );
}
