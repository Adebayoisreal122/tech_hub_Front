'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useApp } from '@/lib/app-context';

export default function LoginPage() {
  const { login } = useApp();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError('');
    try { const u = await login(form.email, form.password); router.push(u.role === 'admin' ? '/admin' : '/dashboard'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Login failed.'); setBusy(false); }
  };

  return (
    <div className="container-x grid min-h-[70vh] place-items-center py-12">
      <form onSubmit={submit} className="card w-full max-w-md space-y-5 p-8">
        <div><h1 className="text-2xl font-bold">Welcome back</h1><p className="mt-1 text-sm text-navy-500">Log in to continue learning.</p></div>
        <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" required className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        <div><div className="flex items-center justify-between"><label className="label" htmlFor="password">Password</label><Link href="/forgot-password" className="mb-1.5 text-sm font-semibold text-brand-600">Forgot password?</Link></div><input id="password" type="password" required minLength={6} className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <p className="text-center text-sm text-navy-500">New here? <Link href="/register" className="font-semibold text-brand-600">Create an account</Link></p>
      </form>
    </div>
  );
}
