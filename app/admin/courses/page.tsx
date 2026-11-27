'use client';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { api, DEMO } from '@/lib/api';
import { courses, formatNaira } from '@/lib/data';

export default function AdminCourses() {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({ title: '', category: 'Web Development', level: 'Beginner', price: 0, type: 'main' });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!DEMO) await api('/admin/courses', { method: 'POST', body: JSON.stringify(form) });
      setMsg(DEMO ? 'Demo mode: connect your API to save courses.' : 'Course saved.');
      setOpen(false);
    } catch (err) { setMsg(err instanceof Error ? err.message : 'Could not save the course.'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-navy-500">{msg}</p>
        <button className="btn-primary" onClick={() => setOpen(!open)}><Plus className="h-4 w-4" />New course</button>
      </div>

      {open && (
        <form onSubmit={save} className="card grid gap-4 p-6 md:grid-cols-2">
          <div className="md:col-span-2"><label className="label" htmlFor="t">Title</label><input id="t" required className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div><label className="label" htmlFor="c">Category</label><input id="c" className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
          <div><label className="label" htmlFor="l">Level</label><select id="l" className="input" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>{['Beginner', 'Intermediate', 'Advanced'].map((l) => <option key={l}>{l}</option>)}</select></div>
          <div><label className="label" htmlFor="p">Price (₦)</label><input id="p" type="number" min={0} className="input" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></div>
          <div><label className="label" htmlFor="ty">Type</label><select id="ty" className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option value="main">Main course</option><option value="bonus">Bonus link</option></select></div>
          <div className="md:col-span-2"><button className="btn-primary">Save course</button></div>
        </form>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead className="bg-cream-100"><tr><th className="th">Course</th><th className="th">Type</th><th className="th">Level</th><th className="th">Price</th><th className="th">Students</th></tr></thead>
          <tbody className="divide-y divide-navy-50">
            {courses.map((c) => (
              <tr key={c.id}><td className="td font-medium">{c.title}</td><td className="td">{c.type === 'main' ? 'Main' : 'Bonus link'}</td><td className="td">{c.level}</td><td className="td">{c.price ? formatNaira(c.price) : 'Free'}</td><td className="td">{c.students}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
