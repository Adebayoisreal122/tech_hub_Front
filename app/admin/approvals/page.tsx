'use client';
import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { api, DEMO } from '@/lib/api';
import { useAdminData } from '@/lib/admin';
import { formatNaira, mainCourse } from '@/lib/data';

type Row = { id: string; name: string; email: string; joined: string; reason: string | null; claim: { note: string; date: string } | null; suggestedAmount: number };
const sample: Row[] = [{ id: 'd1', name: 'Grace Eze', email: 'grace@example.com', joined: '2026-11-22', reason: null, claim: { note: 'Transfer from Grace Eze, GTBank', date: '2026-11-22' }, suggestedAmount: mainCourse.price }];

export default function AdminApprovals() {
  const [filter, setFilter] = useState<'pending' | 'rejected'>('pending');
  const { data, loading, error, reload } = useAdminData<Row>(`/admin/approvals?status=${filter}`, sample);
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [declining, setDeclining] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [msg, setMsg] = useState('');

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    if (DEMO) return setMsg('Demo mode: connect your API to approve students.');
    try { await fn(); setMsg(ok); setDeclining(null); setReason(''); await reload(); }
    catch (e) { setMsg(e instanceof Error ? e.message : 'Something went wrong.'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Filter" className="flex gap-1 rounded-xl bg-white p-1 shadow-soft">
          {(['pending', 'rejected'] as const).map((f) => (
            <button key={f} role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} className={`rounded-lg px-4 py-1.5 text-sm font-semibold ${filter === f ? 'bg-navy-800 text-cream-50' : 'text-navy-600'}`}>{f === 'pending' ? 'Waiting for approval' : 'Declined'}</button>
          ))}
        </div>
        <p className="text-sm text-navy-500" role="status">{msg || error}</p>
      </div>
      <p className="text-sm text-navy-500">Check your bank or Paystack for the payment first. Approving records the payment, enrols the student in the course and opens their portal. Students who said they have paid are listed first.</p>

      {data.map((r) => (
        <article key={r.id} className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-semibold">{r.name} <span className="font-normal text-navy-400">· {r.email}</span></p>
              <p className="text-sm text-navy-500">Registered {r.joined}</p>
              {r.claim
                ? <p className="mt-2 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900"><span className="font-semibold">Says they paid:</span> {r.claim.note}</p>
                : <p className="mt-2 text-sm text-navy-400">No payment message yet.</p>}
              {r.reason && <p className="mt-2 text-sm text-red-700">Declined: {r.reason}</p>}
            </div>

            <div className="flex flex-col items-end gap-2">
              <label className="text-xs text-navy-500" htmlFor={`amt-${r.id}`}>Amount received (₦)</label>
              <input id={`amt-${r.id}`} type="number" min={0} className="input w-40 text-right" value={amounts[r.id] ?? r.suggestedAmount} onChange={(e) => setAmounts({ ...amounts, [r.id]: e.target.value })} />
              <div className="flex gap-2">
                {filter === 'pending' && <button className="btn-ghost" onClick={() => setDeclining(declining === r.id ? null : r.id)}><X className="h-4 w-4" />Decline</button>}
                <button className="btn-primary" onClick={() => run(() => api(`/admin/approvals/${r.id}/approve`, { method: 'POST', body: JSON.stringify({ amount: Number(amounts[r.id] ?? r.suggestedAmount) }) }), `${r.name} approved and enrolled (${formatNaira(Number(amounts[r.id] ?? r.suggestedAmount))}).`)}><Check className="h-4 w-4" />Approve and enrol</button>
              </div>
            </div>
          </div>

          {declining === r.id && (
            <div className="mt-4 flex gap-2 border-t border-navy-100 pt-4">
              <input className="input" placeholder="Reason shown to the student, e.g. Payment not received" aria-label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} />
              <button className="btn-navy" disabled={reason.trim().length < 2} onClick={() => run(() => api(`/admin/approvals/${r.id}/reject`, { method: 'POST', body: JSON.stringify({ reason }) }), `${r.name} declined.`)}>Confirm decline</button>
            </div>
          )}
        </article>
      ))}
      {!loading && !data.length && <p className="text-navy-500">{filter === 'pending' ? 'No students are waiting for approval.' : 'No declined students.'}</p>}
    </div>
  );
}
