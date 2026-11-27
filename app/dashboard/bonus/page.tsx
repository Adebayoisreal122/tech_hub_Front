'use client';
import Link from 'next/link';
import { ExternalLink, Lock } from 'lucide-react';
import CategoryIcon from '@/components/CategoryIcon';
import { bonusCourses, MAIN_SLUG } from '@/lib/data';
import { useApp } from '@/lib/app-context';

export default function Bonus() {
  const { enrolled } = useApp();
  const unlocked = enrolled.includes(MAIN_SLUG);
  return (
    <div className="space-y-6">
      {!unlocked && <p className="rounded-xl bg-cream-200 p-4 text-sm text-navy-700">Bonus courses unlock when you enrol in <Link href={`/courses/${MAIN_SLUG}`} className="font-semibold text-brand-600">Full-Stack Web Development</Link>.</p>}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {bonusCourses.map((c) => (
          <div key={c.id} className="card flex flex-col p-5">
            <CategoryIcon category={c.category} className="h-8 w-8 text-brand-500" />
            <h3 className="mt-3 font-bold">{c.title}</h3>
            <p className="mt-1 flex-1 text-sm text-navy-500">{c.tagline}</p>
            {unlocked
              ? <a href={c.bonusUrl} target="_blank" rel="noreferrer" className="btn-navy mt-4"><ExternalLink className="h-4 w-4" />Open course</a>
              : <span className="mt-4 flex items-center gap-2 text-sm text-navy-400"><Lock className="h-4 w-4" />Locked</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
