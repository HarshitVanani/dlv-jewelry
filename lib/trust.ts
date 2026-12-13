/**
 * Content for the trust section and reviews. Everything marked SAMPLE must be
 * replaced with DLV's real figures and real customer reviews before going live
 * (later this comes from the admin panel). Never publish invented reviews or numbers.
 */

export const LINKS = {
  igi: 'https://www.igi.org/', // "Verify Report" on IGI's site: report number + carat weight
  bisCareAndroid: 'https://play.google.com/store/apps/details?id=com.bis.bisapp',
  bisCareIOS: 'https://apps.apple.com/in/app/bis-care-app/id6443724891',
  bisInfo: 'https://www.bis.gov.in/hallmarking-overview/consumer-protection/',
};

export const PROMISES = [
  { icon: 'leaf', t: 'Lab-grown, not mined', d: 'Every diamond is grown by chemical vapour deposition (CVD) in our own facility.' },
  { icon: 'report', t: 'IGI report from one carat', d: 'Centre stones of one carat and above come with their own IGI grading report.' },
  { icon: 'hallmark', t: 'BIS hallmarked gold', d: '14KT and 18KT gold, hallmarked with a unique HUID on every piece.' },
  { icon: 'scale', t: 'Priced on today’s gold rate', d: 'Gold, making charges and stones are listed separately. Nothing hidden.' },
] as const;

export const JOURNEY = [
  { t: 'Grown', d: 'A diamond seed grows layer by layer in our CVD reactors over a few weeks.' },
  { t: 'Cut & polished', d: 'Master cutters in Surat facet it for the most light return.' },
  { t: 'Graded by IGI', d: 'From one carat, an independent IGI lab grades it and laser-inscribes the report number.' },
  { t: 'Hallmarked', d: 'The gold is tested by a BIS centre and stamped with its own HUID.' },
  { t: 'Delivered', d: 'Insured, in a sealed box, with the report and an invoice that lists every part of the price.' },
];

/** SAMPLE figures – replace with DLV's real numbers. */
export const STATS_ARE_SAMPLE = true;
export const STATS = [
  { value: 15, suffix: '+', label: 'Years in Surat' },
  { value: 20000, suffix: '+', label: 'Pieces delivered' },
  { value: 4.8, suffix: '★', label: 'Average Google rating', decimals: 1 },
  { value: 100, suffix: '%', label: 'Hallmarked gold' },
];

/** SAMPLE certificate shown in the flip card (not a real report). */
export const SAMPLE_REPORT = {
  number: 'LG 000000000',
  shape: 'Round Brilliant',
  carat: '1.01',
  colour: 'E',
  clarity: 'VVS1',
  cut: 'Ideal',
  polish: 'Excellent',
  symmetry: 'Excellent',
  growth: 'CVD',
};

export interface Review { name: string; city: string; rating: number; text: string; when: string; piece?: string }

/**
 * SAMPLE reviews – placeholders only, to show the design. Replace with DLV's real
 * Google reviews (with the customer's permission) before the site goes live.
 */
export const REVIEWS_ARE_SAMPLE = true;
export const REVIEWS: Review[] = [
  { name: 'Customer name', city: 'City', rating: 5, when: 'Sample', piece: 'Solitaire ring', text: 'Sample review: a real customer’s words about the ring, the service and delivery go here.' },
  { name: 'Customer name', city: 'City', rating: 5, when: 'Sample', piece: 'Stud earrings', text: 'Sample review: real feedback about the sparkle, the IGI report and the hallmark goes here.' },
  { name: 'Customer name', city: 'City', rating: 5, when: 'Sample', piece: 'Custom ring', text: 'Sample review: a story about designing a custom ring and how it looked on the day goes here.' },
  { name: 'Customer name', city: 'City', rating: 5, when: 'Sample', piece: 'Tennis bracelet', text: 'Sample review: comments about the price breakdown and the gold rate being clear go here.' },
  { name: 'Customer name', city: 'City', rating: 5, when: 'Sample', piece: 'Pendant', text: 'Sample review: feedback about packaging, gifting and the try-on feature goes here.' },
  { name: 'Customer name', city: 'City', rating: 5, when: 'Sample', piece: 'Halo ring', text: 'Sample review: a real customer’s experience with resizing or exchange goes here.' },
];
