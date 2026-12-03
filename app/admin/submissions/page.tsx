'use client';
import { useAdminData } from '@/lib/admin';

type Submission = { id: string; student: string; email?: string; lesson: string; tasksDone: number; submission: string; date: string };
const sample: Submission[] = [
  { id: 'd1', student: 'Amina Bello', email: 'amina@example.com', lesson: 'Put it live', tasksDone: 4, submission: 'https://example.netlify.app', date: '2026-11-20' },
];
const isLink = (s: string) => /^https?:\/\//.test(s); // only real web links become clickable

export default function AdminSubmissions() {
  const { data, loading, error } = useAdminData<Submission>('/admin/submissions', sample);
  return (
    <div className="space-y-4">
      <p className="text-sm text-navy-500">Links and notes students hand in with their class exercises, newest first.</p>
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead className="bg-cream-100"><tr><th className="th">Student</th><th className="th">Class exercise</th><th className="th">Tasks done</th><th className="th">Submission</th><th className="th">Updated</th></tr></thead>
          <tbody className="divide-y divide-navy-50">
            {data.map((s) => (
              <tr key={s.id}>
                <td className="td font-medium">{s.student}<span className="block text-xs font-normal text-navy-400">{s.email}</span></td>
                <td className="td">{s.lesson}</td>
                <td className="td">{s.tasksDone}</td>
                <td className="td max-w-xs break-words">{isLink(s.submission) ? <a href={s.submission} target="_blank" rel="noreferrer noopener" className="font-medium text-brand-700 hover:underline">{s.submission}</a> : s.submission}</td>
                <td className="td">{s.date}</td>
              </tr>
            ))}
            {!loading && !data.length && <tr><td className="td text-navy-500" colSpan={5}>No submissions yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
