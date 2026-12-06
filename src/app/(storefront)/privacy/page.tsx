import type { Metadata } from 'next';
import Link from 'next/link';
import { InfoPage, InfoSection } from '@/components/info/InfoPage';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'What information VYBE collects, why, and how it is kept safe.',
};

export default function PrivacyPage() {
  return (
    <InfoPage path="/privacy" eyebrow="Legal" title="Privacy Policy" updated="December 2026">
      <InfoSection title="The short version">
        <p>
          We collect only what we need to make and deliver your order and to talk to you about it. We don&apos;t sell
          your information, and we don&apos;t share it with anyone except the services that help us run the store.
        </p>
      </InfoSection>

      <InfoSection title="What we collect">
        <ul>
          <li>
            <strong>Order details:</strong> your name, mobile number, delivery address, city and anything you add in
            order notes.
          </li>
          <li>
            <strong>Account details</strong> (if you create one): name, mobile number, optional email, and a password
            stored only in scrambled (hashed) form.
          </li>
          <li>
            <strong>Payment proof</strong> (bank transfer only): the receipt image you upload.
          </li>
          <li>
            <strong>On your device:</strong> your wishlist is kept in your browser, and so is your cart unless you&apos;re
            signed in. A sign-in cookie keeps you logged in.
          </li>
        </ul>
        <p>We never see or store card numbers.</p>
      </InfoSection>

      <InfoSection title="How we use it">
        <ul>
          <li>To confirm, make, ship and support your order.</li>
          <li>To send order updates by WhatsApp or email.</li>
          <li>To prevent fraud and abuse of the store.</li>
        </ul>
      </InfoSection>

      <InfoSection title="Who we share it with">
        <p>
          Your delivery details go to our courier so they can deliver your parcel. Our website runs on trusted hosting,
          database and image services that store data on our behalf. None of them may use it for anything else.
        </p>
      </InfoSection>

      <InfoSection title="How long we keep it">
        <p>
          We keep order records for as long as we need them for accounting, returns and the law. You can ask us to
          delete your account at any time.
        </p>
      </InfoSection>

      <InfoSection title="Your choices">
        <p>
          You can ask to see, correct or delete the information we hold about you. <Link href="/contact">Contact us</Link>{' '}
          and we&apos;ll respond within a few days.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
