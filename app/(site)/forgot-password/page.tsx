'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { MailCheck } from 'lucide-react';
import { api, DEMO } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [emailEnabled, setEmailEnabled] = useState(true);
  useEffect(() => { if (!DEMO) api<{ emailEnabled: boolean }>('/config').then((c) => setEmailEnabled(c.emailEnabled)).catch(() => {}); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      if (!DEMO) await api('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
      setSent(true);
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not send the reset link.'); }
    setBusy(false);
  };

  return (
    <div className="container-x grid min-h-[70vh] place-items-center py-12">
      <div className="card w-full max-w-md p-8">
        {!emailEnabled ? (
          <div className="text-center">
            <h1 className="text-2xl font-bold">Reset your password</h1>
            <p className="mt-2 text-sm text-navy-500">Password reset by email is not available yet. Please contact your instructor and they will help you get back in.</p>
            <Link href="/login" className="btn-navy mt-6">Back to log in</Link>
          </div>
        ) : sent ? (
          <div className="text-center">
            <MailCheck className="mx-auto h-10 w-10 text-brand-500" />
            <h1 className="mt-4 text-2xl font-bold">Check your email</h1>
            <p className="mt-2 text-sm text-navy-500">
              {DEMO ? 'Demo mode: no email is sent. Connect the API to use password reset.' : `If an account exists for ${email}, a reset link is on its way. It works for 1 hour. Check your spam folder too.`}
            </p>
            <Link href="/login" className="btn-navy mt-6">Back to log in</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <div><h1 className="text-2xl font-bold">Forgot your password?</h1><p className="mt-1 text-sm text-navy-500">Enter your email and we will send you a link to choose a new one.</p></div>
            <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
            <button className="btn-primary w-full" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
            <p className="text-center text-sm text-navy-500">Remembered it? <Link href="/login" className="font-semibold text-brand-600">Log in</Link></p>
          </form>
        )}
      </div>
    </div>
  );
}
