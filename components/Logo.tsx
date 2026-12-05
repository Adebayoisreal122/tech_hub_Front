import Link from 'next/link';

// The Isrealight Technology logo (public/logo.png). On dark backgrounds it sits on a cream chip so the navy outline and
// the "TECHNOLOGY" text stay readable.
export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3" aria-label="Isrealight Tech Hub home">
      <span className={light ? 'rounded-lg bg-cream-50 px-2 py-1' : ''}>
        <img src="/logo.png" alt="Isrealight Technology" width={960} height={338} className="h-9 w-auto" />
      </span>
      <span className={`hidden border-l pl-3 font-display text-base font-bold leading-none sm:block ${light ? 'border-white/20 text-cream-50' : 'border-navy-200 text-navy-800'}`}>Tech Hub</span>
    </Link>
  );
}
