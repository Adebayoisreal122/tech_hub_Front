'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LayoutDashboard, LogOut, Menu, ShieldCheck, X } from 'lucide-react';
import Logo from './Logo';
import { useApp } from '@/lib/app-context';

const links = [{ href: '/', label: 'Home' }, { href: '/courses', label: 'Courses' }, { href: '/#bonus', label: 'Bonus library' }];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, ready, logout } = useApp();
  const router = useRouter();
  const signOut = () => { setOpen(false); logout(); router.push('/'); };
  return (
    <header className="sticky top-0 z-40 border-b border-navy-100 bg-cream-100/90 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => <Link key={l.href} href={l.href} className="text-sm font-medium text-navy-600 hover:text-brand-600">{l.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {ready && user ? (
            <>
              {isAdmin && <Link href="/admin" className="btn-ghost"><ShieldCheck className="h-4 w-4" />Admin</Link>}
              <Link href="/dashboard" className="btn-navy"><LayoutDashboard className="h-4 w-4" />My portal</Link>
              <button onClick={signOut} className="btn-ghost"><LogOut className="h-4 w-4" />Log out</button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-semibold text-navy-700 hover:text-brand-600">Log in</Link>
              <Link href="/register" className="btn-primary">Create account</Link>
            </>
          )}
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="space-y-1 border-t border-navy-100 bg-cream-50 px-4 py-3 md:hidden" onClick={() => setOpen(false)}>
          {links.map((l) => <Link key={l.href} href={l.href} className="block rounded-lg px-3 py-2 text-sm font-medium text-navy-700 hover:bg-cream-200">{l.label}</Link>)}
          {user ? (
            <>
              <Link href="/dashboard" className="btn-navy mt-2 w-full">My portal</Link>
              <button onClick={signOut} className="btn-ghost w-full"><LogOut className="h-4 w-4" />Log out</button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost mt-2 w-full">Log in</Link>
              <Link href="/register" className="btn-primary w-full">Create account</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
