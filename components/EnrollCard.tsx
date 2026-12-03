'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { BadgeCheck, ExternalLink, Lock, PlayCircle, Tag, X } from 'lucide-react';
import type { Course } from '@/lib/types';
import { formatNaira, MAIN_SLUG } from '@/lib/data';
import { checkCoupon, type CouponResult } from '@/lib/features';
import { useApp } from '@/lib/app-context';
import VerifyEmailNotice from './VerifyEmailNotice';

export default function EnrollCard({ course }: { course: Course }) {
  const { user, enrolled, enroll } = useApp();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState<CouponResult | null>(null);
  const [couponError, setCouponError] = useState('');
  const [checking, setChecking] = useState(false);
  const bonus = course.type === 'bonus';
  const owned = enrolled.includes(course.slug);
  const unlocked = bonus && enrolled.includes(MAIN_SLUG);
  const canBuy = !bonus && !owned && !user?.needsEmailVerification && user?.status !== 'rejected';
  const price = applied ? applied.amount : course.price;

  const apply = async () => {
    setChecking(true); setCouponError('');
    try { setApplied(await checkCoupon(code, course)); }
    catch (e) { setApplied(null); setCouponError(e instanceof Error ? e.message : 'Could not check that code.'); }
    setChecking(false);
  };

  const buy = async () => {
    if (!user) return router.push('/login');
    setBusy(true); setError('');
    try { window.location.href = await enroll(course, applied?.code); }
    catch (e) { setError(e instanceof Error ? e.message : 'Payment could not start.'); setBusy(false); }
  };

  return (
    <div className="card p-6 lg:sticky lg:top-24">
      {!bonus && (
        <div>
          <p className="font-display text-3xl font-bold text-navy-900">{price === 0 ? 'Free' : formatNaira(price)}</p>
          {applied && <p className="mt-1 text-sm text-navy-500"><s>{formatNaira(applied.originalAmount)}</s> <span className="font-semibold text-green-700">You save {formatNaira(applied.discount)}</span></p>}
        </div>
      )}
      {bonus && <p className="font-display text-2xl font-bold text-navy-900">Free with the main course</p>}

      <div className="mt-5 space-y-3">
        {!bonus && owned && <Link href={`/learn/${course.slug}`} className="btn-primary w-full"><PlayCircle className="h-4 w-4" />Continue learning</Link>}
        {!bonus && !owned && user?.needsEmailVerification && <VerifyEmailNotice email={user.email} />}
        {!bonus && !owned && user?.status === 'rejected' && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">Your account was declined. Please contact us.</p>}

        {canBuy && user && (
          applied ? (
            <p className="flex items-center justify-between rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800"><span className="flex items-center gap-2"><Tag className="h-4 w-4" />{applied.code} applied</span><button onClick={() => { setApplied(null); setCode(''); }} aria-label="Remove coupon"><X className="h-4 w-4" /></button></p>
          ) : (
            <div>
              <div className="flex gap-2">
                <input className="input" placeholder="Coupon code" value={code} onChange={(e) => setCode(e.target.value)} aria-label="Coupon code" />
                <button onClick={apply} disabled={!code.trim() || checking} className="btn-ghost">{checking ? '…' : 'Apply'}</button>
              </div>
              {couponError && <p className="mt-1.5 text-sm text-red-600" role="alert">{couponError}</p>}
            </div>
          )
        )}

        {canBuy && <button onClick={buy} disabled={busy} className="btn-primary w-full">{busy ? 'Opening checkout…' : price === 0 ? 'Enrol for free' : 'Enrol with Paystack'}</button>}
        {canBuy && user?.status === 'pending' && <p className="text-center text-sm text-navy-500">Prefer a bank transfer? <Link href="/dashboard" className="font-semibold text-brand-600">See the account details</Link></p>}
        {bonus && unlocked && <a href={course.bonusUrl} target="_blank" rel="noreferrer" className="btn-primary w-full"><ExternalLink className="h-4 w-4" />Open bonus course</a>}
        {bonus && !unlocked && (
          <>
            <p className="flex items-start gap-2 rounded-lg bg-cream-200 p-3 text-sm text-navy-700"><Lock className="mt-0.5 h-4 w-4 shrink-0" />Enrol in the Web Development course to unlock this link.</p>
            <Link href={`/courses/${MAIN_SLUG}`} className="btn-navy w-full">View main course</Link>
          </>
        )}
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      </div>

      <ul className="mt-6 space-y-2.5 text-sm text-navy-600">
        {['Lifetime access', 'Learn on phone or laptop', 'Quizzes and a certificate of completion', 'Bonus course library'].map((t) => (
          <li key={t} className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-brand-500" />{t}</li>
        ))}
      </ul>
    </div>
  );
}
