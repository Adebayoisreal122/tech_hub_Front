'use client';
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api, DEMO } from '@/lib/api';
import { useAdminData } from '@/lib/admin';
import { formatNaira } from '@/lib/data';

type Coupon = { id: string; code: string; type: 'percent' | 'fixed'; value: number; maxUses: number | null; usedCount: number; expiresAt: string | null; active: boolean; course: string | null };
const sample: Coupon[] = [{ id: 'd1', code: 'WELCOME10', type: 'percent', value: 10, maxUses: 100, usedCount: 3, expiresAt: null, active: true, course: null }];

export default function AdminCoupons() {
  const { data, loading, error, reload } = useAdminData<Coupon>('/admin/coupons', sample);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({ code: '', type: 'percent', value: 10, maxUses: '', expiresAt: '' });

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    if (DEMO) return setMsg('Demo mode: connect your API to manage coupons.');
    try { await fn(); setMsg(ok); await reload(); } catch (e) { setMsg(e instanceof Error ? e.message : 'Something went wrong.'); }
  };

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    run(() => api('/admin/coupons', { method: 'POST', body: JSON.stringify({ code: form.code, type: form.type, value: Number(form.value), maxUses: form.maxUses ? Number(form.maxUses) : null, expiresAt: form.expiresAt || null }) }), 'Coupon created.')
      .then(() => { if (!DEMO) setOpen(false); });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-navy-500" role="status">{msg || (error && error)}</p>
        <button className="btn-primary" onClick={() => setOpen(!open)}><Plus className="h-4 w-4" />New coupon</button>
      </div>

      {open && (
        <form onSubmit={create} className="card grid gap-4 p-6 md:grid-cols-2">
          <div><label className="label" htmlFor="code">Code</label><input id="code" required className="input uppercase" placeholder="LAUNCH20" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></div>
          <div><label className="label" htmlFor="type">Discount type</label><select id="type" className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option value="percent">Percentage off</option><option value="fixed">Fixed amount off (₦)</option></select></div>
          <div><label className="label" htmlFor="value">{form.type === 'percent' ? 'Percent (1 to 100)' : 'Amount in naira'}</label><input id="value" type="number" min={1} max={form.type === 'percent' ? 100 : undefined} required className="input" value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} /></div>
          <div><label className="label" htmlFor="max">Maximum uses (optional)</label><input id="max" type="number" min={1} className="input" placeholder="Unlimited" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} /></div>
          <div><label className="label" htmlFor="exp">Last valid day (optional)</label><input id="exp" type="date" className="input" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} /></div>
          <div className="flex items-end"><button className="btn-primary">Create coupon</button></div>
        </form>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead className="bg-cream-100"><tr><th className="th">Code</th><th className="th">Discount</th><th className="th">Used</th><th className="th">Expires</th><th className="th">Status</th><th className="th"><span className="sr-only">Actions</span></th></tr></thead>
          <tbody className="divide-y divide-navy-50">
            {data.map((c) => (
              <tr key={c.id}>
                <td className="td font-mono font-semibold">{c.code}</td>
                <td className="td">{c.type === 'percent' ? `${c.value}%` : formatNaira(c.value)}</td>
                <td className="td">{c.usedCount} / {c.maxUses ?? 'no limit'}</td>
                <td className="td">{c.expiresAt ? new Date(c.expiresAt).toLocaleDateString('en-NG') : 'Never'}</td>
                <td className="td"><button onClick={() => run(() => api(`/admin/coupons/${c.id}`, { method: 'PUT', body: JSON.stringify({ active: !c.active }) }), c.active ? 'Coupon paused.' : 'Coupon active.')} className={`rounded-md px-2 py-1 text-xs font-semibold ${c.active ? 'bg-green-100 text-green-700' : 'bg-navy-100 text-navy-600'}`}>{c.active ? 'Active' : 'Paused'}</button></td>
                <td className="td text-right"><button aria-label={`Delete ${c.code}`} onClick={() => run(() => api(`/admin/coupons/${c.id}`, { method: 'DELETE' }), 'Coupon deleted.')} className="text-navy-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button></td>
              </tr>
            ))}
            {!loading && !data.length && <tr><td className="td text-navy-500" colSpan={6}>No coupons yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
