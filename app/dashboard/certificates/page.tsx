'use client';
import { Lock, Printer } from 'lucide-react';
import ProgressBar from '@/components/ProgressBar';
import { courses } from '@/lib/data';
import { certificateId, courseProgress } from '@/lib/progress';
import { useApp } from '@/lib/app-context';

export default function Certificates() {
  const { user, enrolled, completed, courseComplete, quizProgress } = useApp();
  const mine = courses.filter((c) => c.type === 'main' && enrolled.includes(c.slug));
  if (!mine.length) return <p className="text-navy-500">Certificates appear here after you enrol and finish a course.</p>;

  return (
    <div className="space-y-8">
      {mine.map((c) => {
        const p = courseProgress(c, completed);
        const q = quizProgress(c.slug);
        if (!courseComplete(c)) {
          return (
            <div key={c.id} className="card flex items-center gap-4 p-6">
              <Lock className="h-8 w-8 shrink-0 text-navy-300" />
              <div className="flex-1"><p className="font-semibold">{c.title}</p><p className="mb-2 text-sm text-navy-500">Finish all lessons ({p.pct}%){q.total > 0 && <> and pass every module quiz ({q.passed} of {q.total} passed)</>} to unlock your certificate.</p><ProgressBar value={p.pct} /></div>
            </div>
          );
        }
        return (
          <div key={c.id}>
            <div className="mx-auto max-w-3xl rounded-2xl border-[6px] border-navy-800 bg-cream-50 p-3 shadow-soft print:shadow-none">
              <div className="rounded-xl border-2 border-brand-500 px-6 py-10 text-center sm:px-14">
                <img src="/logo.png" alt="Isrealight Technology" width={960} height={338} className="mx-auto h-14 w-auto" />
                <p className="mt-4 text-sm text-navy-500">Isrealight Tech Hub certifies that</p>
                <h2 className="mt-2 font-display text-4xl font-extrabold text-navy-900">{user?.name}</h2>
                <p className="mt-4 text-navy-600">has successfully completed</p>
                <h3 className="mt-1 text-2xl font-bold text-brand-600">{c.title}</h3>
                <div className="mt-8 flex justify-between border-t border-navy-100 pt-4 text-xs text-navy-500">
                  <span>Issued {new Date().toLocaleDateString('en-NG', { dateStyle: 'long' })}</span>
                  <span>ID {certificateId(c.slug, user?.email ?? '')}</span>
                </div>
              </div>
            </div>
            <div className="mt-4 text-center print:hidden"><button onClick={() => window.print()} className="btn-navy"><Printer className="h-4 w-4" />Print or save as PDF</button></div>
          </div>
        );
      })}
    </div>
  );
}
