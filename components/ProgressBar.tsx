export default function ProgressBar({ value, light = false }: { value: number; light?: boolean }) {
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full ${light ? 'bg-white/15' : 'bg-navy-100'}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${value}%` }} />
    </div>
  );
}
