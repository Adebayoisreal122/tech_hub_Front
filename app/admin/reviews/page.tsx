'use client';
import { useState } from 'react';
import { Star, Trash2 } from 'lucide-react';
import { api, DEMO } from '@/lib/api';
import { useAdminData } from '@/lib/admin';

type AdminReview = { id: string; student: string; course: string; rating: number; comment: string; date: string; reply: string | null };
const sample: AdminReview[] = [{ id: 'd1', student: 'Amina Bello', course: 'Web Development: Beginner to Professional', rating: 4, comment: 'Sample review for demo mode.', date: '2026-11-02', reply: null }];

export default function AdminReviews() {
  const { data, loading, error, reload } = useAdminData<AdminReview>('/admin/reviews', sample);
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    if (DEMO) return setMsg('Demo mode: connect your API to reply to or remove reviews.');
    try { await fn(); setMsg(ok); await reload(); } catch (e) { setMsg(e instanceof Error ? e.message : 'Something went wrong.'); }
  };

  return (
    <div className="space-y-5">
      <p className="text-sm text-navy-500" role="status">{msg || error}</p>
      {data.map((r) => (
        <article key={r.id} className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold">{r.student} <span className="font-normal text-navy-400">on {r.course} · {r.date}</span></p>
              <p className="mt-1 flex" role="img" aria-label={`${r.rating} out of 5`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`h-4 w-4 ${n <= r.rating ? 'fill-brand-400 text-brand-400' : 'text-navy-200'}`} />)}</p>
            </div>
            <button aria-label="Delete review" onClick={() => run(() => api(`/admin/reviews/${r.id}`, { method: 'DELETE' }), 'Review removed.')} className="text-navy-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
          </div>
          {r.comment && <p className="mt-3 text-sm text-navy-700">{r.comment}</p>}
          {r.reply
            ? <p className="mt-3 rounded-lg bg-cream-200 p-3 text-sm"><span className="font-semibold">Your reply: </span>{r.reply}</p>
            : (
              <div className="mt-3 flex gap-2">
                <input className="input" placeholder="Write a public reply" aria-label="Reply" value={replies[r.id] ?? ''} onChange={(e) => setReplies({ ...replies, [r.id]: e.target.value })} />
                <button className="btn-navy" disabled={!replies[r.id]?.trim()} onClick={() => run(() => api(`/admin/reviews/${r.id}/reply`, { method: 'POST', body: JSON.stringify({ text: replies[r.id] }) }), 'Reply posted.')}>Reply</button>
              </div>
            )}
        </article>
      ))}
      {!loading && !data.length && <p className="text-navy-500">No reviews yet.</p>}
    </div>
  );
}
