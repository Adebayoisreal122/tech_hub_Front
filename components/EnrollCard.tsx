'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { BadgeCheck, ExternalLink, Lock, PlayCircle } from 'lucide-react';
import type { Course } from '@/lib/types';
import { formatNaira, MAIN_SLUG } from '@/lib/data';
import { useApp } from '@/lib/app-context';
import VerifyEmailNotice from './VerifyEmailNotice';

export default function EnrollCard({ course }: { course: Course }) {
  const { user, enrolled, enroll } = useApp();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const bonus = course.type === 'bonus';
  const owned = enrolled.includes(course.slug);
  const unlocked = bonus && enrolled.includes(MAIN_SLUG);

  const buy = async () => {
    if (!user) return router.push('/login');
    setBusy(true); setError('');
    try { window.location.href = await enroll(course); }
    catch (e) { setError(e instanceof Error ? e.message : 'Payment could not start.'); setBusy(false); }
  };

  return (
    <div className="card p-6 lg:sticky lg:top-24">
      {!bonus && <p className="font-display text-3xl font-bold text-navy-900">{formatNaira(course.price)}</p>}
      {bonus && <p className="font-display text-2xl font-bold text-navy-900">Free with the main course</p>}

      <div className="mt-5 space-y-3">
        {!bonus && owned && <Link href={`/learn/${course.slug}`} className="btn-primary w-full"><PlayCircle className="h-4 w-4" />Continue learning</Link>}
        {!bonus && !owned && user?.emailVerified === false && <VerifyEmailNotice email={user.email} />}
        {!bonus && !owned && user?.emailVerified !== false && <button onClick={buy} disabled={busy} className="btn-primary w-full">{busy ? 'Opening checkout…' : 'Enrol with Paystack'}</button>}
        {bonus && unlocked && <a href={course.bonusUrl} target="_blank" rel="noreferrer" className="btn-primary w-full"><ExternalLink className="h-4 w-4" />Open bonus course</a>}
        {bonus && !unlocked && (
          <>
            <p className="flex items-start gap-2 rounded-lg bg-cream-200 p-3 text-sm text-navy-700"><Lock className="mt-0.5 h-4 w-4 shrink-0" />Enrol in Full-Stack Web Development to unlock this link.</p>
            <Link href={`/courses/${MAIN_SLUG}`} className="btn-navy w-full">View main course</Link>
          </>
        )}
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      </div>

      <ul className="mt-6 space-y-2.5 text-sm text-navy-600">
        {['Lifetime access', 'Learn on phone or laptop', 'Certificate of completion', 'Bonus course library'].map((t) => (
          <li key={t} className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-brand-500" />{t}</li>
        ))}
      </ul>
    </div>
  );
}
