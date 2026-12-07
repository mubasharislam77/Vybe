import type { Metadata } from 'next';
import Link from 'next/link';
import { InfoPage, InfoSection } from '@/components/info/InfoPage';

export const metadata: Metadata = {
  title: 'Size Guide',
  description: 'VYBE hoodie measurements for sizes S to XXL, and how to pick your fit.',
};

/**
 * Garment measurements in inches, laid flat. Keep in step with the
 * production spec sheet; update here if the pattern changes.
 */
const SIZES = [
  { size: 'S', chest: 23, length: 27, sleeve: 22, height: "5'3\" – 5'6\"" },
  { size: 'M', chest: 24, length: 28, sleeve: 23, height: "5'6\" – 5'9\"" },
  { size: 'L', chest: 25, length: 29, sleeve: 24, height: "5'9\" – 5'11\"" },
  { size: 'XL', chest: 26, length: 30, sleeve: 25, height: "5'11\" – 6'1\"" },
  { size: 'XXL', chest: 27, length: 31, sleeve: 25.5, height: "6'1\" +" },
];

export default function SizeGuidePage() {
  return (
    <InfoPage
      path="/size-guide"
      eyebrow="Help"
      title="Size Guide"
      intro="VYBE hoodies are oversized and unisex. Take your usual size for a relaxed fit, or size down for a closer one."
    >
      <InfoSection title="Measurements (inches)">
        <div className="overflow-x-auto border border-ink/10">
          <table className="w-full min-w-[480px] text-left text-sm tabular-nums">
            <thead className="bg-ink text-ivory">
              <tr className="font-display text-[11px] uppercase tracking-widest2">
                <th className="px-4 py-3">Size</th>
                <th className="px-4 py-3">Chest (½)</th>
                <th className="px-4 py-3">Length</th>
                <th className="px-4 py-3">Sleeve</th>
                <th className="px-4 py-3">Suits height</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10 bg-white">
              {SIZES.map((r) => (
                <tr key={r.size} className="transition-colors hover:bg-lime/10">
                  <th scope="row" className="px-4 py-3 font-display text-base text-ink">
                    {r.size}
                  </th>
                  <td className="px-4 py-3 text-ink">{r.chest}</td>
                  <td className="px-4 py-3 text-ink">{r.length}</td>
                  <td className="px-4 py-3 text-ink">{r.sleeve}</td>
                  <td className="px-4 py-3 text-ink-600">{r.height}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-ink-400">
          Measured flat, armpit to armpit for chest. Allow ±1 inch, as every piece is cut and finished by hand.
        </p>
      </InfoSection>

      <InfoSection title="Socks">
        <p>
          All VYBE socks are <strong>one size</strong>. The fuzzy knit stretches to fit most adult feet, roughly UK
          4–9 (EU 37–43).
        </p>
      </InfoSection>

      <InfoSection title="How to measure">
        <p>The easiest way: lay a hoodie you love flat and compare it with the chart.</p>
        <ul>
          <li>
            <strong>Chest:</strong> straight across, from armpit to armpit.
          </li>
          <li>
            <strong>Length:</strong> from the highest point of the shoulder to the bottom hem.
          </li>
          <li>
            <strong>Sleeve:</strong> from the shoulder seam to the end of the cuff.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="Between sizes?">
        <p>
          Go with your usual size for the intended oversized look. Size down if you prefer it closer to the body.
          Still unsure? <Link href="/contact">Send us your height and usual size</Link> and we&apos;ll tell you what to get.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
