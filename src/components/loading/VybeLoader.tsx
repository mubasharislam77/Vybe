import { VybeMark } from '@/components/ui/VybeMark';

/**
 * The animated VYBE mark: an ink fill sweeps up through a faint outline of
 * the logo, then clears, on a loop (a soft pulse under reduced motion).
 * Purely visual; the caller provides the status semantics.
 */
export function VybeLoader({ size = 'md', label }: { size?: 'sm' | 'md' | 'lg'; label?: string }) {
  const dims = { sm: 'h-8', md: 'h-14', lg: 'h-20' }[size];
  return (
    <div className="flex flex-col items-center gap-4">
      <div className={`relative aspect-[637/585] ${dims} animate-vybe-breathe motion-reduce:animate-vybe-pulse`}>
        <VybeMark className="absolute inset-0 h-full w-full text-ink/15" />
        <div className="absolute inset-0 animate-vybe-fill motion-reduce:animate-none">
          <VybeMark className="h-full w-full text-ink" />
        </div>
      </div>
      <div className="relative h-[2px] w-16 overflow-hidden bg-ink/10" aria-hidden="true">
        <span className="absolute inset-y-0 left-0 w-1/3 animate-vybe-shuttle bg-burgundy motion-reduce:animate-none" />
      </div>
      {label && <p className="font-display text-[10px] uppercase tracking-widest2 text-ink-600">{label}</p>}
    </div>
  );
}
