'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, LogOut, RefreshCw, XCircle } from 'lucide-react';
import Logo from './Logo';
import { api } from '@/lib/api';
import { formatNaira, MAIN_SLUG } from '@/lib/data';
import { useApp } from '@/lib/app-context';

type Info = { courseTitle?: string; amount: number; bank: { bankName: string; accountName: string; accountNumber: string; note: string } | null; claimedAt: string | null };

// Shown instead of the student portal until the admin has confirmed the student's payment and approved them.
export default function PendingApproval() {
  const { user, logout, refresh } = useApp();
  const router = useRouter();
  const rejected = user?.status === 'rejected';
  const [info, setInfo] = useState<Info | null>(null);
  const [claimedAt, setClaimedAt] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (rejected) return;
    api<Info>('/me/payment-info').then((i) => { setInfo(i); setClaimedAt(i.claimedAt); }).catch(() => {});
  }, [rejected]);

  const claim = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError('');
    try { await api('/me/payment-claim', { method: 'POST', body: JSON.stringify({ note }) }); setClaimedAt(new Date().toISOString()); setNote(''); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not send your message.'); }
    setBusy(false);
  };
  const check = async () => { setChecked(false); await refresh().catch(() => {}); setChecked(true); };

  return (
    <div className="min-h-screen bg-cream-100">
      <header className="flex items-center justify-between border-b border-navy-100 bg-cream-50 px-4 py-3 sm:px-8">
        <Logo />
        <button onClick={() => { logout(); router.push('/login'); }} className="flex items-center gap-2 text-sm text-navy-500 hover:text-brand-600"><LogOut className="h-4 w-4" />Log out</button>
      </header>

      <main className="mx-auto max-w-2xl space-y-6 px-4 py-10">
        {rejected ? (
          <div className="card p-8 text-center">
            <XCircle className="mx-auto h-10 w-10 text-red-600" />
            <h1 className="mt-4 text-2xl font-bold">Your account was not approved</h1>
            {user?.rejectionReason && <p className="mt-2 text-navy-700">{user.rejectionReason}</p>}
            <p className="mt-3 text-sm text-navy-500">If you think this is a mistake, please contact your instructor.</p>
          </div>
        ) : (
          <>
            <div className="text-center">
              <Clock className="mx-auto h-10 w-10 text-brand-500" />
              <h1 className="mt-4 text-3xl font-bold">Welcome{user ? `, ${user.name.split(' ')[0]}` : ''}. Your account is waiting for approval.</h1>
              <p className="mt-2 text-navy-600">Once your payment is confirmed, your student portal and classes will open.</p>
            </div>

            <section className="card p-6">
              <h2 className="text-lg font-bold">1. Make your payment</h2>
              {info?.bank ? (
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div><dt className="text-navy-500">Bank</dt><dd className="font-semibold">{info.bank.bankName}</dd></div>
                  <div><dt className="text-navy-500">Account name</dt><dd className="font-semibold">{info.bank.accountName}</dd></div>
                  <div><dt className="text-navy-500">Account number</dt><dd className="font-display text-xl font-bold">{info.bank.accountNumber}</dd></div>
                  <div><dt className="text-navy-500">Amount</dt><dd className="font-display text-xl font-bold">{formatNaira(info.amount)}</dd></div>
                  {info.bank.note && <p className="rounded-lg bg-cream-200 p-3 text-navy-700 sm:col-span-2">{info.bank.note}</p>}
                </dl>
              ) : (
                <p className="mt-3 text-sm text-navy-600">Contact your instructor for the payment details{info ? ` (${formatNaira(info.amount)})` : ''}.</p>
              )}
              <p className="mt-4 text-sm text-navy-500">Prefer to pay by card? <Link href={`/courses/${MAIN_SLUG}`} className="font-semibold text-brand-600">Pay online with Paystack</Link>. Your portal opens straight away when the payment succeeds.</p>
            </section>

            <section className="card p-6">
              <h2 className="text-lg font-bold">2. Tell us you have paid</h2>
              {claimedAt ? (
                <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-800" role="status">Thank you. We told the admin on {new Date(claimedAt).toLocaleDateString('en-NG')}. You will get access as soon as the payment is confirmed.</p>
              ) : (
                <form onSubmit={claim} className="mt-3 space-y-3">
                  <label htmlFor="note" className="label">Payment reference, or the name on the transfer</label>
                  <input id="note" required minLength={2} maxLength={300} className="input" placeholder="e.g. Transfer from Ada Obi, GTBank, 2:30pm" value={note} onChange={(e) => setNote(e.target.value)} />
                  {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
                  <button className="btn-primary" disabled={busy}>{busy ? 'Sending…' : 'I have paid'}</button>
                </form>
              )}
            </section>

            <div className="text-center">
              <button onClick={check} className="btn-ghost"><RefreshCw className="h-4 w-4" />Check if I have been approved</button>
              {checked && <p className="mt-2 text-sm text-navy-500" role="status">Still waiting. We will open your portal as soon as your payment is confirmed.</p>}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
