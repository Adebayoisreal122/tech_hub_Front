'use client';
import { ClipboardCheck, LayoutDashboard, LibraryBig, Star, Tag, Users } from 'lucide-react';
import PortalShell from '@/components/PortalShell';

const items = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/courses', label: 'Courses', icon: LibraryBig },
  { href: '/admin/students', label: 'Students', icon: Users },
  { href: '/admin/quizzes', label: 'Quizzes', icon: ClipboardCheck },
  { href: '/admin/coupons', label: 'Coupons', icon: Tag },
  { href: '/admin/reviews', label: 'Reviews', icon: Star },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <PortalShell items={items} title="Admin dashboard" role="admin">{children}</PortalShell>;
}
