'use client';
import { CreditCard, GraduationCap, LibraryBig, TrendingUp } from 'lucide-react';
import { courses, formatNaira, mockPayments, mockStudents } from '@/lib/data';

export default function AdminOverview() {
  const revenue = mockPayments.filter((p) => p.status === 'success').reduce((n, p) => n + p.amount, 0);
  const stats = [
    { label: 'Revenue', value: formatNaira(revenue), icon: TrendingUp },
    { label: 'Students', value: mockStudents.length, icon: GraduationCap },
    { label: 'Courses', value: courses.length, icon: LibraryBig },
    { label: 'Payments', value: mockPayments.length, icon: CreditCard },
  ];
  return (
    <div className="space-y-8">
      <p className="rounded-xl bg-cream-200 p-3 text-sm text-navy-700">These figures are sample data. Connect your Express API to show live numbers.</p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card flex items-center gap-4 p-5">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-navy-800 text-brand-400"><Icon className="h-5 w-5" /></span>
            <div><p className="font-display text-2xl font-bold">{value}</p><p className="text-sm text-navy-500">{label}</p></div>
          </div>
        ))}
      </div>
      <section className="card overflow-x-auto">
        <h2 className="border-b border-navy-100 p-5 text-lg font-bold">Recent payments</h2>
        <table className="w-full">
          <thead className="bg-cream-100"><tr><th className="th">Student</th><th className="th">Date</th><th className="th">Amount</th><th className="th">Status</th></tr></thead>
          <tbody className="divide-y divide-navy-50">
            {mockPayments.map((p) => (
              <tr key={p.id}><td className="td font-medium">{p.student}</td><td className="td">{p.date}</td><td className="td">{formatNaira(p.amount)}</td>
                <td className="td"><span className={`rounded-md px-2 py-1 text-xs font-semibold ${p.status === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{p.status === 'success' ? 'Paid' : 'Failed'}</span></td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
