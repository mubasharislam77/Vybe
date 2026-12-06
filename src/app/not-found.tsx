import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import { NotFoundContent } from '@/components/layout/NotFoundContent';

/** Unmatched URLs land here, outside the storefront group, so add its chrome. */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main>
        <NotFoundContent />
      </main>
      <SiteFooter />
    </>
  );
}
