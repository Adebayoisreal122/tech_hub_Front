'use client';
import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, XCircle } from 'lucide-react';
import { api } from '@/lib/api';

function ResetForm() {
  const token = useSearchParams().get('token');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (!token) {
    return (
      <div className="text-center">
        <XCircle className="mx-auto h-10 w-10 text-red-600" />
        <h1 className="mt-4 text-2xl font-bold">This link is not valid</h1>
        <p className="mt-2 text-sm text-navy-500">Open the link from your email again, or request a new one.</p>
        <Link href="/forgot-password" className="btn-navy mt-6">Request a new link</Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-green-600" />
        <h1 className="mt-4 text-2xl font-bold">Password updated</h1>
        <p className="mt-2 text-sm text-navy-500">Log in with your new password. Any other devices have been signed out.</p>
        <Link href="/login" className="btn-primary mt-6">Log in</Link>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (password !== confirm) return setError('The two passwords do not match.');
    setBusy(true);
    try { await api('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password }) }); setDone(true); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not update the password.'); }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div><h1 className="text-2xl font-bold">Choose a new password</h1><p className="mt-1 text-sm text-navy-500">Use at least 6 characters.</p></div>
      <div><label className="label" htmlFor="password">New password</label><input id="password" type="password" required minLength={6} autoComplete="new-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
      <div><label className="label" htmlFor="confirm">Confirm password</label><input id="confirm" type="password" required minLength={6} autoComplete="new-password" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></div>
      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error} {error.includes('expired') && <Link href="/forgot-password" className="font-semibold underline">Request a new link</Link>}
        </p>
      )}
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Saving…' : 'Save new password'}</button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="container-x grid min-h-[70vh] place-items-center py-12">
      <div className="card w-full max-w-md p-8"><Suspense><ResetForm /></Suspense></div>
    </div>
  );
}
