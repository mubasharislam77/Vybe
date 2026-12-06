import type { Metadata } from 'next';
import Link from 'next/link';
import { getStoreSettings } from '@/lib/repositories/settings.repo';
import { InfoPage, InfoSection } from '@/components/info/InfoPage';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Reach VYBE on WhatsApp, phone or email for orders, sizing and returns.',
};
export const dynamic = 'force-dynamic';

function displayPhone(e164: string): string {
  return e164.startsWith('+92') ? `0${e164.slice(3, 6)} ${e164.slice(6)}` : e164;
}

interface Channel {
  label: string;
  value: string;
  href: string;
  note: string;
  primary: boolean;
}

export default async function ContactPage() {
  const s = await getStoreSettings();
  const channels: Channel[] = [];
  if (s.whatsappSupportNumberE164) {
    channels.push({
      label: 'WhatsApp',
      value: displayPhone(s.whatsappSupportNumberE164),
      href: `https://wa.me/${s.whatsappSupportNumberE164.replace('+', '')}`,
      note: 'The fastest way to reach us.',
      primary: true,
    });
  }
  if (s.contactPhoneE164) {
    channels.push({
      label: 'Call',
      value: displayPhone(s.contactPhoneE164),
      href: `tel:${s.contactPhoneE164}`,
      note: 'For quick questions.',
      primary: false,
    });
  }
  if (s.contactEmail) {
    channels.push({
      label: 'Email',
      value: s.contactEmail,
      href: `mailto:${s.contactEmail}`,
      note: 'For anything that needs detail.',
      primary: false,
    });
  }

  return (
    <InfoPage path="/contact" eyebrow="Help" title="Talk to us" intro="Real answers from a real person, not a bot.">
      <div className="mb-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {channels.map((c) => {
          const external = c.href.startsWith('http');
          return (
            <a
              key={c.label}
              href={c.href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noreferrer' : undefined}
              className={`flex flex-col gap-2 border p-6 transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_28px_-18px_rgba(23,23,23,0.4)] motion-reduce:hover:translate-y-0 ${
                c.primary ? 'border-ink bg-ink text-ivory' : 'border-ink/15 bg-white text-ink hover:border-ink'
              }`}
            >
              <span className={`font-display text-xs uppercase tracking-widest2 ${c.primary ? 'text-lime' : 'text-burgundy'}`}>
                {c.label}
              </span>
              <span className="break-all font-display text-lg">{c.value}</span>
              <span className={`text-xs ${c.primary ? 'text-ivory/60' : 'text-ink-400'}`}>{c.note}</span>
            </a>
          );
        })}
      </div>

      <InfoSection title="Before you message">
        <ul>
          <li>
            About an order? Include your <strong>order number</strong>. It starts with VYB-.
          </li>
          <li>
            Not sure of your size? Send your height and usual size, or check the <Link href="/size-guide">size guide</Link>.
          </li>
          <li>
            Want to know where your order is? <Link href="/track-order">Track it here</Link>.
          </li>
        </ul>
      </InfoSection>

      {s.socialLinks.length > 0 && (
        <InfoSection title="Follow along">
          <div className="flex flex-wrap gap-3">
            {s.socialLinks.map((l) => (
              <a
                key={l.platform}
                href={l.url}
                target="_blank"
                rel="noreferrer"
                className="border border-ink/15 px-4 py-2 capitalize !no-underline hover:border-ink"
              >
                {l.platform}
              </a>
            ))}
          </div>
        </InfoSection>
      )}
    </InfoPage>
  );
}
