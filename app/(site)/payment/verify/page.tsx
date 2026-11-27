'use client';
import Link from 'next/link';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { useApp } from '@/lib/app-context';

function Verify() {
  const reference = useSearchParams().get('reference');
  const [status, setStatus] = useState<'loading' | 'success' | 'failed'>('loading');
  const { refresh } = useApp();
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;

  useEffect(() => {
    if (!reference) return setStatus('failed');
    api(`/payments/verify/${reference}`)
      .then(async () => { await refreshRef.current().catch(() => {}); setStatus('success'); }) // reload enrolments so the portal shows the new course
      .catch(() => setStatus('failed'));
  }, [reference]);

  return (
    <div className="card mx-auto max-w-md p-8 text-center">
      {status === 'loading' && <><Loader2 className="mx-auto h-10 w-10 animate-spin text-brand-500" /><p className="mt-4 font-semibold">Confirming your payment…</p></>}
      {status === 'success' && <><CheckCircle2 className="mx-auto h-10 w-10 text-green-600" /><h1 className="mt-4 text-xl font-bold">Payment received</h1><p className="mt-1 text-sm text-navy-500">You are enrolled. Your receipt is in your portal.</p><Link href="/dashboard/courses" className="btn-primary mt-6">Go to my courses</Link></>}
      {status === 'failed' && <><XCircle className="mx-auto h-10 w-10 text-red-600" /><h1 className="mt-4 text-xl font-bold">Payment not confirmed</h1><p className="mt-1 text-sm text-navy-500">You have not been charged, or the bank is still processing. Try again from the course page.</p><Link href="/courses" className="btn-navy mt-6">Back to courses</Link></>}
    </div>
  );
}

export default function VerifyPage() {
  return <div className="container-x py-20"><Suspense><Verify /></Suspense></div>;
}
