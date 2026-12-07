import type { Metadata } from 'next';
import Link from 'next/link';
import { getStoreSettings } from '@/lib/repositories/settings.repo';
import { formatPKR } from '@/lib/utils/money';
import { InfoPage, InfoSection, FactGrid } from '@/components/info/InfoPage';

export const metadata: Metadata = {
  title: 'Shipping',
  description: 'How long VYBE hoodies take to make and deliver, shipping fees and cash on delivery across Pakistan.',
};
export const dynamic = 'force-dynamic';

export default async function ShippingPage() {
  const settings = await getStoreSettings();
  const free = settings.freeShippingThresholdMinor;

  return (
    <InfoPage
      path="/shipping"
      eyebrow="Help"
      title="Shipping"
      intro="Hoodies are printed to order. Socks ship straight from stock. Either way, to your door anywhere in Pakistan."
    >
      <FactGrid
        facts={[
          { value: '7–10', label: 'Days to make a hoodie' },
          { value: '3–6', label: 'Days to deliver' },
          { value: formatPKR(settings.defaultShippingFeeMinor), label: 'Standard shipping' },
          { value: 'COD', label: 'Pay on delivery' },
        ]}
      />

      <InfoSection title="How it works">
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>
            <strong>You order.</strong> We confirm by phone or WhatsApp, usually within a day.
          </li>
          <li>
            <strong>We make it.</strong> Your hoodie is printed and finished in 7–10 days.
          </li>
          <li>
            <strong>We ship it.</strong> Our courier delivers in 3–6 business days depending on your city.
          </li>
        </ol>
        <p>
          <strong>Socks and other in-stock items</strong> skip the making step and leave us within 1–2 business days.
          If your order mixes both, we&apos;ll confirm with you whether it ships together or in two parts.
        </p>
        <p>
          Follow every step on the <Link href="/track-order">track order</Link> page, using the order number and code
          from your confirmation.
        </p>
      </InfoSection>

      <InfoSection title="Shipping fees">
        {settings.shippingZones.length > 0 ? (
          <div className="overflow-x-auto border border-ink/10">
            <table className="w-full text-left text-sm">
              <thead className="bg-ink/[0.04] font-display text-[11px] uppercase tracking-widest2 text-ink">
                <tr>
                  <th className="px-4 py-3">Zone</th>
                  <th className="px-4 py-3">Fee</th>
                  <th className="px-4 py-3">Cash on delivery</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {settings.shippingZones.map((z) => (
                  <tr key={z.name}>
                    <td className="px-4 py-3 text-ink">
                      {z.name}
                      {z.cities.length > 0 && (
                        <span className="block text-xs text-ink-400">
                          {z.cities.slice(0, 6).join(', ')}
                          {z.cities.length > 6 ? '…' : ''}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-ink">{formatPKR(z.feeMinor)}</td>
                    <td className="px-4 py-3">{z.codEligible ? 'Available' : 'Not available'}</td>
                  </tr>
                ))}
                <tr>
                  <td className="px-4 py-3 text-ink">Everywhere else</td>
                  <td className="px-4 py-3 text-ink">{formatPKR(settings.defaultShippingFeeMinor)}</td>
                  <td className="px-4 py-3">Available</td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <p>
            Shipping is a flat <strong>{formatPKR(settings.defaultShippingFeeMinor)}</strong> anywhere in Pakistan.
          </p>
        )}
        {typeof free === 'number' && (
          <p>
            Orders over <strong>{formatPKR(free)}</strong> ship free.
          </p>
        )}
        <p>The exact fee is shown at checkout before you place your order.</p>
      </InfoSection>

      <InfoSection title="Paying">
        <ul>
          <li>
            <strong>Cash on delivery:</strong> pay the rider when your parcel arrives.
          </li>
          <li>
            <strong>Bank transfer:</strong> transfer, then upload the receipt from your order page. We start making
            your hoodie once it&apos;s verified.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="Delays and missed deliveries">
        <p>
          Public holidays, weather and courier backlogs can add a day or two. If the rider can&apos;t reach you, they
          will try again. If your order is running late, <Link href="/contact">message us</Link> with your order number
          and we&apos;ll chase it.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
