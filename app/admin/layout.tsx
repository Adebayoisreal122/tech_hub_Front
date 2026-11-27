'use client';
import { LayoutDashboard, LibraryBig, Users } from 'lucide-react';
import PortalShell from '@/components/PortalShell';

const items = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/courses', label: 'Courses', icon: LibraryBig },
  { href: '/admin/students', label: 'Students', icon: Users },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <PortalShell items={items} title="Admin dashboard" role="admin">{children}</PortalShell>;
}
