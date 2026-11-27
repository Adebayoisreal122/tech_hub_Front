'use client';
import { Award, CreditCard, Gift, LayoutDashboard, LibraryBig } from 'lucide-react';
import PortalShell from '@/components/PortalShell';

const items = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/courses', label: 'My courses', icon: LibraryBig },
  { href: '/dashboard/bonus', label: 'Bonus library', icon: Gift },
  { href: '/dashboard/certificates', label: 'Certificates', icon: Award },
  { href: '/dashboard/payments', label: 'Payments', icon: CreditCard },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <PortalShell items={items} title="Student portal">{children}</PortalShell>;
}
