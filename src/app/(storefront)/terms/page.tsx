import type { Metadata } from 'next';
import Link from 'next/link';
import { InfoPage, InfoSection } from '@/components/info/InfoPage';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'The terms for buying from VYBE.',
};

export default function TermsPage() {
  return (
    <InfoPage path="/terms" eyebrow="Legal" title="Terms of Service" updated="December 2026">
      <InfoSection title="Ordering">
        <p>
          When you place an order, you&apos;re making an offer to buy. It&apos;s accepted once we confirm it by phone,
          WhatsApp or email. We may decline or cancel an order, for example if we can&apos;t reach you to confirm it or a
          price was listed in error. If you&apos;ve already paid, you&apos;ll get a full refund.
        </p>
      </InfoSection>

      <InfoSection title="Prices and payment">
        <p>
          Prices are in Pakistani Rupees. Shipping is shown at checkout before you place your order. You can pay cash on
          delivery or by bank transfer. Bank transfer orders go into production once payment is verified.
        </p>
      </InfoSection>

      <InfoSection title="Made to order">
        <p>
          Most products are made after you order them. Production takes 7–10 days, followed by delivery. These times are
          estimates and can occasionally run longer. See <Link href="/shipping">Shipping</Link> for details.
        </p>
      </InfoSection>

      <InfoSection title="Colours and photos">
        <p>
          We photograph our products as accurately as we can, but screens vary and hand-finished prints can differ
          slightly from piece to piece.
        </p>
      </InfoSection>

      <InfoSection title="Returns">
        <p>
          Our <Link href="/returns">Returns &amp; Exchanges</Link> policy explains what you can return and how.
        </p>
      </InfoSection>

      <InfoSection title="Designs">
        <p>
          All designs, artwork and photos on this site belong to VybeTheBrand. Please don&apos;t copy or reproduce them
          without permission.
        </p>
      </InfoSection>

      <InfoSection title="Questions">
        <p>
          <Link href="/contact">Get in touch</Link>. We&apos;re happy to help.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
