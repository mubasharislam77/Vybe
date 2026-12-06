import type { Metadata } from 'next';
import Link from 'next/link';
import { requireCustomerPage } from '@/lib/auth/session';
import { findCustomerById } from '@/lib/repositories/customers.repo';
import { listOrdersForCustomer } from '@/lib/repositories/orders.repo';
import { customerSignOut } from '@/lib/actions/customer-auth.actions';
import { Container } from '@/components/ui/Container';
import { LinkButton } from '@/components/ui/Button';
import { formatPKR } from '@/lib/utils/money';
import type { FulfillmentStatus } from '@/types/domain';

export const metadata: Metadata = { title: 'My account', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

const STATUS: Record<FulfillmentStatus, { label: string; tone: string }> = {
  pending: { label: 'Placed', tone: 'bg-ink/5 text-ink' },
  confirmed: { label: 'Confirmed', tone: 'bg-lime/30 text-ink' },
  processing: { label: 'Being made', tone: 'bg-lime/30 text-ink' },
  shipped: { label: 'Shipped', tone: 'bg-ink text-ivory' },
  delivered: { label: 'Delivered', tone: 'bg-ink text-lime' },
  cancelled: { label: 'Cancelled', tone: 'bg-burgundy/10 text-burgundy' },
  returned: { label: 'Returned', tone: 'bg-burgundy/10 text-burgundy' },
};

const dateFmt = new Intl.DateTimeFormat('en-PK', { dateStyle: 'medium', timeZone: 'Asia/Karachi' });

export default async function AccountPage() {
  const user = await requireCustomerPage();
  const [customer, { items: orders }] = await Promise.all([
    findCustomerById(user.id),
    listOrdersForCustomer(user.id, { pageSize: 24 }),
  ]);
  const firstName = (customer?.fullName ?? user.name ?? '').split(' ')[0];

  return (
    <Container className="py-10 lg:py-16">
      <div className="flex flex-col gap-6 border-b border-ink/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 font-display text-xs uppercase tracking-widest2 text-burgundy">My account</p>
          <h1 className="font-display text-4xl uppercase tracking-tight text-ink sm:text-5xl">Hey, {firstName}</h1>
        </div>
        <form action={customerSignOut}>
          <button type="submit" className="min-h-[44px] text-sm text-ink-600 underline underline-offset-4 hover:text-burgundy">
            Sign out
          </button>
        </form>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <section className="lg:col-span-8" aria-labelledby="orders-heading">
          <h2 id="orders-heading" className="mb-5 font-display text-sm uppercase tracking-widest2 text-ink">
            Your orders
          </h2>
          {orders.length === 0 ? (
            <div className="border border-dashed border-ink/20 px-6 py-12 text-center">
              <p className="font-display text-xl uppercase text-ink">No orders yet</p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-ink-600">
                Every hoodie is made to order for you. Find the line that speaks to you.
              </p>
              <LinkButton href="/shop" className="mt-6">
                Shop the drop
              </LinkButton>
            </div>
          ) : (
            <ul className="divide-y divide-ink/10 border-y border-ink/10">
              {orders.map((o) => {
                const status = STATUS[o.fulfillmentStatus];
                const itemCount = o.items.reduce((n, i) => n + i.quantity, 0);
                return (
                  <li key={o._id.toString()}>
                    <Link
                      href={`/track-order/${o.orderNumber}?token=${o.trackingToken}`}
                      className="group flex flex-wrap items-center gap-x-6 gap-y-2 py-5 transition-colors hover:bg-ink/[0.02]"
                    >
                      <div className="min-w-[9rem]">
                        <p className="font-display text-base text-ink">{o.orderNumber}</p>
                        <p className="text-xs text-ink-400">{dateFmt.format(o.placedAt)}</p>
                      </div>
                      <span className={`px-2.5 py-1 font-display text-[11px] uppercase tracking-widest2 ${status.tone}`}>
                        {status.label}
                      </span>
                      <span className="text-sm text-ink-600">
                        {itemCount} {itemCount === 1 ? 'item' : 'items'}
                      </span>
                      <span className="ml-auto font-display text-base text-ink">{formatPKR(o.totalMinor)}</span>
                      <span aria-hidden="true" className="text-ink-400 transition-transform group-hover:translate-x-1 group-hover:text-ink">
                        →
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <aside className="flex flex-col gap-6 lg:col-span-4">
          <div className="border border-ink/10 bg-white p-6">
            <h2 className="mb-4 font-display text-sm uppercase tracking-widest2 text-ink">Details</h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-ink-400">Name</dt>
                <dd className="text-ink">{customer?.fullName}</dd>
              </div>
              <div>
                <dt className="text-ink-400">Mobile</dt>
                <dd className="text-ink">{customer?.phoneE164}</dd>
              </div>
              {customer?.email && (
                <div>
                  <dt className="text-ink-400">Email</dt>
                  <dd className="break-all text-ink">{customer.email}</dd>
                </div>
              )}
            </dl>
          </div>
          <nav className="grid grid-cols-2 gap-3 text-sm" aria-label="Account shortcuts">
            {[
              { href: '/wishlist', label: 'Wishlist' },
              { href: '/track-order', label: 'Track an order' },
              { href: '/size-guide', label: 'Size guide' },
              { href: '/contact', label: 'Get help' },
            ].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="flex min-h-[52px] items-center justify-between border border-ink/10 px-4 text-ink transition-colors hover:border-ink"
              >
                {l.label}
                <span aria-hidden="true">→</span>
              </Link>
            ))}
          </nav>
        </aside>
      </div>
    </Container>
  );
}
