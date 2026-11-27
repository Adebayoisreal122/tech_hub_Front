'use client';
import { formatNaira, getCourse } from '@/lib/data';
import { useApp } from '@/lib/app-context';

export default function Payments() {
  const { payments } = useApp();
  if (!payments.length) return <p className="text-navy-500">No payments yet. Receipts appear here after you enrol.</p>;
  return (
    <div className="card overflow-x-auto">
      <table className="w-full">
        <thead className="bg-cream-100"><tr><th className="th">Course</th><th className="th">Reference</th><th className="th">Date</th><th className="th">Amount</th><th className="th">Status</th></tr></thead>
        <tbody className="divide-y divide-navy-50">
          {payments.map((p) => (
            <tr key={p.id}>
              <td className="td font-medium">{getCourse(p.courseSlug)?.title ?? p.courseSlug}</td>
              <td className="td text-navy-500">{p.reference}</td>
              <td className="td">{new Date(p.date).toLocaleDateString('en-NG')}</td>
              <td className="td">{formatNaira(p.amount)}</td>
              <td className="td"><span className={`rounded-md px-2 py-1 text-xs font-semibold ${p.status === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{p.status === 'success' ? 'Paid' : 'Failed'}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
