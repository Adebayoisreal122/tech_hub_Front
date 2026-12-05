'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { LogOut, type LucideIcon } from 'lucide-react';
import Logo from './Logo';
import PendingApproval from './PendingApproval';
import VerifyEmailNotice from './VerifyEmailNotice';
import { useApp } from '@/lib/app-context';

export type NavItem = { href: string; label: string; icon: LucideIcon };

export default function PortalShell({ items, title, role, children }: { items: NavItem[]; title: string; role?: 'admin'; children: ReactNode }) {
  const { user, ready, logout } = useApp();
  const path = usePathname();
  const router = useRouter();
  const allowed = !!user && (!role || user.role === role);

  useEffect(() => {
    if (ready && !allowed) router.replace(user ? '/dashboard' : '/login');
  }, [ready, allowed, user, router]);

  if (!ready || !allowed) return <div className="grid min-h-screen place-items-center text-navy-400">Loading your portal…</div>;

  // New students see payment details and an "I have paid" form until the admin approves them.
  if (user.role !== 'admin' && (user.status === 'pending' || user.status === 'rejected')) return <PendingApproval />;

  const active = (href: string) => (href === items[0].href ? path === href : path.startsWith(href));

  return (
    <div className="min-h-screen lg:flex">
      <aside className="bg-navy-950 text-navy-100 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col">
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:block lg:px-5 lg:py-6">
          <Logo light />
          {/* The sidebar footer is hidden on phones, so logging out lives here on small screens */}
          <button onClick={() => { logout(); router.push('/login'); }} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-navy-100 hover:bg-white/10 lg:hidden"><LogOut className="h-4 w-4" />Log out</button>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {items.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${active(href) ? 'bg-brand-500 text-white' : 'hover:bg-white/10'}`}>
              <Icon className="h-4 w-4" />{label}
            </Link>
          ))}
        </nav>
        <div className="hidden border-t border-white/10 p-4 lg:block">
          <p className="truncate text-sm font-semibold text-cream-100">{user.name}</p>
          <p className="truncate text-xs text-navy-300">{user.email}</p>
          <button onClick={() => { logout(); router.push('/login'); }} className="mt-3 flex items-center gap-2 text-sm text-navy-200 hover:text-brand-400"><LogOut className="h-4 w-4" />Log out</button>
        </div>
      </aside>
      <main className="min-w-0 flex-1">
        <div className="border-b border-navy-100 bg-cream-50 px-4 py-5 sm:px-8">
          <h1 className="text-2xl font-bold text-navy-900">{title}</h1>
        </div>
        <div className="space-y-6 p-4 sm:p-8">
          {user.needsEmailVerification && <VerifyEmailNotice email={user.email} />}
          {children}
        </div>
      </main>
    </div>
  );
}
