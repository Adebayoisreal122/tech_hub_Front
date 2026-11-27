import { Box, Clapperboard, Code2, Palette, ShieldCheck, type LucideIcon } from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  'Web Development': Code2, '3D & Animation': Box, Cybersecurity: ShieldCheck, Design: Palette, Creative: Clapperboard,
};

export default function CategoryIcon({ category, className }: { category: string; className?: string }) {
  const Icon = icons[category] ?? Code2;
  return <Icon className={className} />;
}
