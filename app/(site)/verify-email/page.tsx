'use client';
import Link from 'next/link';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { useApp } from '@/lib/app-context';
import VerifyEmailNotice from '@/components/VerifyEmailNotice';

function Verify() {
  const token = useSearchParams().get('token');
  const { user, refresh } = useApp();
  const [status, setStatus] = useState<'loading' | 'success' | 'failed'>('loading');
  const [message, setMessage] = useState('');
  const started = useRef(false); // the link works once, so make sure we only send it once
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (!token) { setMessage('This confirmation link is not valid.'); return setStatus('failed'); }
    api('/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) })
      .then(async () => { await refreshRef.current().catch(() => {}); setStatus('success'); }) // clears the notice if they are logged in
      .catch((e) => { setMessage(e instanceof Error ? e.message : 'We could not confirm your email.'); setStatus('failed'); });
  }, [token]);

  return (
    <div className="card mx-auto max-w-md p-8 text-center">
      {status === 'loading' && <><Loader2 className="mx-auto h-10 w-10 animate-spin text-brand-500" /><p className="mt-4 font-semibold">Confirming your email…</p></>}
      {status === 'success' && (
        <>
          <CheckCircle2 className="mx-auto h-10 w-10 text-green-600" />
          <h1 className="mt-4 text-xl font-bold">Email confirmed</h1>
          <p className="mt-1 text-sm text-navy-500">You can now enrol in courses.</p>
          <Link href={user ? '/courses' : '/login'} className="btn-primary mt-6">{user ? 'Browse courses' : 'Log in'}</Link>
        </>
      )}
      {status === 'failed' && (
        <>
          <XCircle className="mx-auto h-10 w-10 text-red-600" />
          <h1 className="mt-4 text-xl font-bold">We could not confirm your email</h1>
          <p className="mt-1 text-sm text-navy-500">{message}</p>
          <div className="mt-6 text-left">
            {user && user.emailVerified === false
              ? <VerifyEmailNotice email={user.email} />
              : <div className="text-center"><Link href={user ? '/dashboard' : '/login'} className="btn-navy">{user ? 'Go to my portal' : 'Log in to request a new link'}</Link></div>}
          </div>
        </>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return <div className="container-x py-20"><Suspense><Verify /></Suspense></div>;
}
