'use client';
import { ClipboardCheck, ClipboardList, LayoutDashboard, LibraryBig, Star, Tag, UserCheck, Users } from 'lucide-react';
import PortalShell from '@/components/PortalShell';

const items = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/approvals', label: 'Approvals', icon: UserCheck },
  { href: '/admin/courses', label: 'Courses', icon: LibraryBig },
  { href: '/admin/students', label: 'Students', icon: Users },
  { href: '/admin/quizzes', label: 'Level tests', icon: ClipboardCheck },
  { href: '/admin/submissions', label: 'Submissions', icon: ClipboardList },
  { href: '/admin/coupons', label: 'Coupons', icon: Tag },
  { href: '/admin/reviews', label: 'Reviews', icon: Star },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <PortalShell items={items} title="Admin dashboard" role="admin">{children}</PortalShell>;
}
