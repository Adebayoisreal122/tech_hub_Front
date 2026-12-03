'use client';
import Link from 'next/link';
import { Award, BookOpenCheck, Gauge, PlayCircle } from 'lucide-react';
import ProgressBar from '@/components/ProgressBar';
import { courses, MAIN_SLUG } from '@/lib/data';
import { courseProgress, nextLesson } from '@/lib/progress';
import { useApp } from '@/lib/app-context';

export default function Overview() {
  const { user, enrolled, completed, courseComplete, quizProgress } = useApp();
  const mine = courses.filter((c) => c.type === 'main' && enrolled.includes(c.slug));
  const rows = mine.map((c) => ({ c, p: courseProgress(c, completed) }));
  const certs = rows.filter((r) => courseComplete(r.c)).length;
  const avg = rows.length ? Math.round(rows.reduce((n, r) => n + r.p.pct, 0) / rows.length) : 0;

  if (!enrolled.includes(MAIN_SLUG)) {
    return (
      <div className="card mx-auto max-w-xl p-10 text-center">
        <h2 className="text-2xl font-bold">Hello {user?.name}, you have no active course yet</h2>
        <p className="mt-2 text-navy-500">Enrol in the Web Development course to start learning, unlock the bonus library and earn your certificate.</p>
        <Link href={`/courses/${MAIN_SLUG}`} className="btn-primary mt-6">View the course</Link>
      </div>
    );
  }

  const stats = [
    { label: 'Courses enrolled', value: mine.length, icon: BookOpenCheck },
    { label: 'Classes completed', value: completed.length, icon: PlayCircle },
    { label: 'Average progress', value: `${avg}%`, icon: Gauge },
    { label: 'Certificates earned', value: certs, icon: Award },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card flex items-center gap-4 p-5">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand-100 text-brand-600"><Icon className="h-5 w-5" /></span>
            <div><p className="font-display text-2xl font-bold">{value}</p><p className="text-sm text-navy-500">{label}</p></div>
          </div>
        ))}
      </div>

      {rows.map(({ c, p }) => (
        <div key={c.id} className="rounded-2xl bg-navy-900 p-6 text-cream-50 shadow-soft">
          <p className="text-sm text-navy-300">Continue where you left off</p>
          <h2 className="mt-1 text-xl font-bold">{c.title}</h2>
          <p className="mt-1 text-sm text-navy-200">Next: {nextLesson(c, completed)?.title}</p>
          <div className="mt-5 max-w-lg"><ProgressBar value={p.pct} light /></div>
          <Link href={`/learn/${c.slug}`} className="btn-primary mt-5"><PlayCircle className="h-4 w-4" />Resume course</Link>
        </div>
      ))}

      <section className="card overflow-hidden">
        <h2 className="border-b border-navy-100 p-5 text-lg font-bold">Academic record</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-cream-100"><tr><th className="th">Course</th><th className="th">Classes</th><th className="th">Progress</th><th className="th">Quizzes</th><th className="th">Status</th></tr></thead>
            <tbody className="divide-y divide-navy-50">
              {rows.map(({ c, p }) => (
                <tr key={c.id}>
                  <td className="td font-medium">{c.title}</td>
                  <td className="td">{p.done} / {p.total}</td>
                  <td className="td w-48"><ProgressBar value={p.pct} /></td>
                  <td className="td">{quizProgress(c.slug).total ? `${quizProgress(c.slug).passed} / ${quizProgress(c.slug).total} passed` : 'None'}</td>
                  <td className="td"><span className={`rounded-md px-2 py-1 text-xs font-semibold ${courseComplete(c) ? 'bg-green-100 text-green-700' : 'bg-brand-100 text-brand-700'}`}>{courseComplete(c) ? 'Completed' : 'In progress'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
