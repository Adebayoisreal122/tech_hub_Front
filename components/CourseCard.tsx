import Link from 'next/link';
import { Clock, Gift, Star } from 'lucide-react';
import type { Course } from '@/lib/types';
import { formatNaira } from '@/lib/data';
import CategoryIcon from './CategoryIcon';

export default function CourseCard({ course }: { course: Course }) {
  const bonus = course.type === 'bonus';
  return (
    <Link href={`/courses/${course.slug}`} className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:border-brand-300">
      <div className="relative grid h-36 place-items-center bg-gradient-to-br from-navy-800 via-navy-700 to-navy-500">
        <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-brand-500/30 blur-2xl" />
        <CategoryIcon category={course.category} className="h-12 w-12 text-brand-400" />
        <span className={`absolute left-3 top-3 rounded-md px-2 py-1 text-xs font-semibold ${bonus ? 'bg-cream-100 text-navy-800' : 'bg-brand-500 text-white'}`}>
          {bonus ? 'Bonus' : 'Main course'}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium text-navy-400">{course.category} · {course.level}</p>
        <h3 className="mt-1 text-lg font-bold leading-snug text-navy-900 group-hover:text-brand-600">{course.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-navy-500">{course.tagline}</p>
        <div className="mt-auto flex items-center justify-between pt-5 text-sm">
          <span className="flex items-center gap-3 text-navy-500">
            <span className="flex items-center gap-1"><Star className="h-4 w-4 fill-brand-400 text-brand-400" />{course.rating}</span>
            <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{course.duration}</span>
          </span>
          {bonus
            ? <span className="flex items-center gap-1 font-semibold text-brand-600"><Gift className="h-4 w-4" />Free bonus</span>
            : <span className="font-display text-lg font-bold text-navy-900">{formatNaira(course.price)}</span>}
        </div>
      </div>
    </Link>
  );
}
