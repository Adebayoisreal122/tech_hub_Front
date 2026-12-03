'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useApp } from '@/lib/app-context';

export default function RegisterPage() {
  const { register } = useApp();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError('');
    try { const u = await register(form.name, form.email, form.password); router.push(u.role === 'admin' ? '/admin' : '/dashboard'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not create the account.'); setBusy(false); }
  };

  return (
    <div className="container-x grid min-h-[70vh] place-items-center py-12">
      <form onSubmit={submit} className="card w-full max-w-md space-y-5 p-8">
        <div><h1 className="text-2xl font-bold">Create your account</h1><p className="mt-1 text-sm text-navy-500">Create your account, then pay to unlock your classes. Your portal opens once your payment is confirmed.</p></div>
        <div><label className="label" htmlFor="name">Full name</label><input id="name" required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" required className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        <div><label className="label" htmlFor="password">Password</label><input id="password" type="password" required minLength={6} className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><p className="mt-1 text-xs text-navy-400">At least 6 characters.</p></div>
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
        <p className="text-center text-sm text-navy-500">Already registered? <Link href="/login" className="font-semibold text-brand-600">Log in</Link></p>
      </form>
    </div>
  );
}
