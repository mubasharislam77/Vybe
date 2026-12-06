import type { Metadata } from 'next';
import Link from 'next/link';
import { InfoPage, InfoSection, FactGrid } from '@/components/info/InfoPage';

export const metadata: Metadata = {
  title: 'Returns & Exchanges',
  description: 'Exchange or return your VYBE hoodie within 7 days of delivery.',
};

export default function ReturnsPage() {
  return (
    <InfoPage
      path="/returns"
      eyebrow="Help"
      title="Returns & Exchanges"
      intro="Didn't fit? Not what you pictured? Tell us within 7 days of delivery and we'll sort it out."
    >
      <FactGrid
        facts={[
          { value: '7 days', label: 'From delivery' },
          { value: 'Size', label: 'Exchanges' },
          { value: 'Defects', label: 'Always covered' },
          { value: 'WhatsApp', label: 'Start a return' },
        ]}
      />

      <InfoSection title="What you can return">
        <ul>
          <li>Unworn and unwashed, with the tags still on.</li>
          <li>
            Requested within <strong>7 days</strong> of delivery.
          </li>
          <li>Anything that arrives damaged, misprinted or in the wrong size or colour, at no cost to you.</li>
        </ul>
      </InfoSection>

      <InfoSection title="Exchanging for a different size">
        <p>
          Every hoodie is made to order, so a size exchange means we make a new one for you. That takes the usual 7–10
          days. Check the <Link href="/size-guide">size guide</Link> before ordering to get it right first time.
        </p>
      </InfoSection>

      <InfoSection title="How to start">
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>
            <Link href="/contact">Message us</Link> with your order number and what you&apos;d like to do.
          </li>
          <li>For damage or a wrong item, include a photo so we can fix it quickly.</li>
          <li>We&apos;ll arrange the pickup or tell you where to send it.</li>
        </ol>
      </InfoSection>

      <InfoSection title="Refunds">
        <p>
          Once we receive and check the item, we refund by bank transfer within 5–7 business days. For cash on delivery
          orders we&apos;ll ask for your account details. The original shipping fee isn&apos;t refunded unless the
          mistake was ours.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
