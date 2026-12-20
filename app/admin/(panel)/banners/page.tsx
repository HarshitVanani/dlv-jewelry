import { listBanners, renderedAt } from '@/lib/server/site';
import BannersManager from './BannersManager';

export const dynamic = 'force-dynamic';

export default async function BannersPage() {
  const banners = await listBanners();
  return (
    <div>
      <p className="text-[11px] tracking-[0.35em] uppercase text-dlv-gold">Banners &amp; offers</p>
      <h1 className="font-display mt-2 text-4xl font-light">What customers see first</h1>
      <p className="mt-2 max-w-2xl text-sm text-dlv-muted">
        A <b>message bar</b> runs along the top of every page; an <b>offer card</b> sits under the hero on the home page.
        Give them start and end times (India time) and they switch on and off by themselves. Offers are shown only:
        prices on the website don’t change, so apply the offer when you bill.
      </p>
      <BannersManager banners={banners} now={renderedAt()} />
    </div>
  );
}
