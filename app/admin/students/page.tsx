'use client';
import ProgressBar from '@/components/ProgressBar';
import { mockStudents } from '@/lib/data';

export default function AdminStudents() {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full">
        <thead className="bg-cream-100"><tr><th className="th">Student</th><th className="th">Email</th><th className="th">Joined</th><th className="th">Progress</th></tr></thead>
        <tbody className="divide-y divide-navy-50">
          {mockStudents.map((s) => (
            <tr key={s.id}><td className="td font-medium">{s.name}</td><td className="td text-navy-500">{s.email}</td><td className="td">{s.joined}</td><td className="td w-52"><ProgressBar value={s.progress} /></td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
