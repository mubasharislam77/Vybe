import type { Metadata } from 'next';
import Image from 'next/image';
import { LinkButton } from '@/components/ui/Button';
import { InfoPage, InfoSection } from '@/components/info/InfoPage';

export const metadata: Metadata = {
  title: 'About',
  description: 'VYBE makes oversized hoodies printed with Urdu poetry, Saraiki sayings and lyrics, made to order in Pakistan.',
};

export default function AboutPage() {
  return (
    <InfoPage
      path="/about"
      eyebrow="The brand"
      title="Words worth wearing"
      intro="VYBE is Pakistani streetwear for the expressive and unapologetic. Every hoodie carries a line."
    >
      <div className="mb-12 grid grid-cols-2 gap-3">
        <div className="relative aspect-[3/4] overflow-hidden bg-ink/5">
          <Image src="/shoot/khwab-cream-man.jpg" alt="Khwab Khayal Jazbaat hoodie in cream" fill sizes="(min-width: 1024px) 30vw, 50vw" className="object-cover" />
        </div>
        <div className="relative mt-10 aspect-[3/4] overflow-hidden bg-ink/5">
          <Image src="/shoot/waqt-cream-woman.jpg" alt="Waqt Bhi Guzar Jaye Ga hoodie in cream" fill sizes="(min-width: 1024px) 30vw, 50vw" className="object-cover" />
        </div>
      </div>

      <InfoSection title="Why words">
        <p>
          Pakistan runs on words: the couplets elders quote, the lines painted on trucks, the songs on every long
          drive. VYBE puts those words where people can read them: big, on the back of a hoodie.
        </p>
        <p>
          Some designs carry Urdu poetry and calligraphy. Some carry Saraiki sayings. Some carry lyrics. Every one has a
          meaning, and we print it on the product page so you know exactly what you&apos;re wearing.
        </p>
      </InfoSection>

      <InfoSection title="Made to order">
        <p>
          We don&apos;t print thousands and hope they sell. Your hoodie is made after you order it, in 7–10 days. It
          means less waste, and every size stays available.
        </p>
      </InfoSection>

      <InfoSection title="The fit">
        <p>
          Hoodies are oversized and drop-shoulder, unisex from S to XXL, in Cream or Black. And for cold floors,
          fuzzy crew socks in three designs and fourteen colours.
        </p>
      </InfoSection>

      <div className="mt-12 flex flex-wrap gap-3">
        <LinkButton href="/collections/the-first-drop">Shop The First Drop</LinkButton>
        <LinkButton href="/contact" variant="secondary">
          Say hello
        </LinkButton>
      </div>
    </InfoPage>
  );
}
