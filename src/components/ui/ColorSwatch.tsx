import type { ButtonHTMLAttributes } from 'react';

/** Perceived lightness (0–1) of a #rrggbb colour, to pick a contrasting check mark. */
function lightness(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return 0;
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

const SIZES = { sm: 'h-9 w-9', md: 'h-11 w-11' } as const;

/**
 * Round colour chip. The colour always sits inside a hairline outline, so
 * light colours (Cream on our ivory background) stay visible; the selected
 * chip also gets an outer ring and a check mark, so selection never depends
 * on telling colours apart.
 */
export function ColorSwatch({
  hex,
  name,
  selected,
  size = 'md',
  className = '',
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  hex: string;
  name: string;
  selected: boolean;
  size?: keyof typeof SIZES;
}) {
  const light = lightness(hex) > 0.6;
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={props['aria-label'] ?? name}
      title={name}
      className={`group relative shrink-0 rounded-full border-2 p-[3px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burgundy focus-visible:ring-offset-2 ${
        selected ? 'border-ink' : 'border-transparent hover:border-ink/35'
      } ${SIZES[size]} ${className}`}
      {...props}
    >
      <span
        className="flex h-full w-full items-center justify-center rounded-full border border-ink/30 shadow-[inset_0_1px_2px_rgba(23,23,23,0.12)]"
        style={{ backgroundColor: hex }}
      >
        {selected && (
          <svg viewBox="0 0 16 16" className={`h-3.5 w-3.5 ${light ? 'text-ink' : 'text-ivory'}`} aria-hidden="true">
            <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
    </button>
  );
}
