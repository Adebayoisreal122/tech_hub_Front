import Link from 'next/link';
import { Zap } from 'lucide-react';

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Isrealight Tech Hub home">
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-500 text-white shadow-glow">
        <Zap className="h-5 w-5" strokeWidth={2.5} />
      </span>
      <span className={`font-display text-lg font-bold leading-none ${light ? 'text-cream-50' : 'text-navy-900'}`}>
        Isrealight<span className="text-brand-500"> Tech Hub</span>
      </span>
    </Link>
  );
}
