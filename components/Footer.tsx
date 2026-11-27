import Link from 'next/link';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-navy-200">
      <div className="container-x flex flex-col gap-8 py-12 md:flex-row md:justify-between">
        <div className="max-w-sm">
          <Logo light />
          <p className="mt-4 text-sm">Practical tech and creative training from Ibadan, Nigeria. Learn web development, then keep growing with bonus courses.</p>
        </div>
        <div className="flex gap-16 text-sm">
          <div className="space-y-2">
            <p className="font-semibold text-cream-100">Learn</p>
            <Link href="/courses" className="block hover:text-brand-400">All courses</Link>
            <Link href="/#bonus" className="block hover:text-brand-400">Bonus library</Link>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-cream-100">Account</p>
            <Link href="/login" className="block hover:text-brand-400">Log in</Link>
            <Link href="/register" className="block hover:text-brand-400">Create account</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-navy-300">© {new Date().getFullYear()} Isrealight Tech Hub. All rights reserved.</div>
    </footer>
  );
}
