import { listReviews, getStoreSettings } from '@/lib/server/site';
import ReviewsManager from './ReviewsManager';

export const dynamic = 'force-dynamic';

export default async function ReviewsPage() {
  const [reviews, settings] = await Promise.all([listReviews(), getStoreSettings()]);
  const shown = reviews.filter((r) => r.visible).length;
  return (
    <div>
      <p className="text-[11px] tracking-[0.35em] uppercase text-dlv-gold">Reviews</p>
      <h1 className="font-display mt-2 text-4xl font-light">{reviews.length ? `${shown} of ${reviews.length} shown` : 'Customer reviews'}</h1>
      <p className="mt-2 max-w-2xl text-sm text-dlv-muted">
        Copy real reviews from Google, Instagram or WhatsApp, only with the customer’s permission. Never write reviews
        yourself: it misleads buyers and breaks Google’s and consumer-protection rules.
        {!shown && ' Until you add one, the website shows clearly labelled placeholders.'}
        {!settings.googleReviews && ' Add your Google reviews link in Settings to show “Read all on Google”.'}
      </p>
      <ReviewsManager reviews={reviews} />
    </div>
  );
}
