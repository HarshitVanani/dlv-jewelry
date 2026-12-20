import { describe, expect, it } from 'vitest';
import {
  bannerStatus, isoToIst, istToIso, liveBanners, maskEmail, maskName, maskPhone, normaliseWhatsApp,
  parseBanner, parseEnquiry, parseReview, parseSettings, safeHref, waLink, type Banner,
} from '@/lib/site-content';

const from = (o: Record<string, unknown>) => (k: string) => o[k];

describe('store settings', () => {
  it('adds 91 to a 10-digit Indian mobile and strips spaces, + and a leading 0', () => {
    expect(normaliseWhatsApp('98765 43210')).toBe('919876543210');
    expect(normaliseWhatsApp('+91 98765-43210')).toBe('919876543210');
    expect(normaliseWhatsApp('098765 43210')).toBe('919876543210');
  });
  it('accepts good details and rejects a short number, bad email and http links', () => {
    const ok = parseSettings(from({ whatsapp: '9876543210', email: 'hi@store.in', instagram: 'https://instagram.com/dlv', address: '  Surat  ' }));
    expect(ok.ok && ok.value.whatsapp).toBe('919876543210');
    expect(ok.ok && ok.value.address).toBe('Surat');
    expect(parseSettings(from({ whatsapp: '12345' })).ok).toBe(false);
    expect(parseSettings(from({ whatsapp: '9876543210', email: 'nope' })).ok).toBe(false);
    expect(parseSettings(from({ whatsapp: '9876543210', instagram: 'http://instagram.com/x' })).ok).toBe(false);
    expect(parseSettings(from({ whatsapp: '9876543210', mapLink: 'javascript:alert(1)' })).ok).toBe(false);
  });
  it('builds a wa.me link with the message encoded', () => {
    expect(waLink('919876543210', 'Hi & hello')).toBe('https://wa.me/919876543210?text=Hi%20%26%20hello');
  });
});

describe('banners', () => {
  const b = (o: Partial<Banner>): Banner => ({ id: 1, kind: 'bar', title: 't', body: '', ctaLabel: '', ctaHref: '', startsAt: null, endsAt: null, active: true, ...o });
  const now = Date.parse('2026-12-20T10:00:00Z');
  it('knows when a banner is live, scheduled, ended or paused', () => {
    expect(bannerStatus(b({}), now)).toBe('live');
    expect(bannerStatus(b({ startsAt: '2026-12-21T00:00:00Z' }), now)).toBe('scheduled');
    expect(bannerStatus(b({ endsAt: '2026-12-20T09:59:00Z' }), now)).toBe('ended');
    expect(bannerStatus(b({ active: false }), now)).toBe('off');
    expect(liveBanners([b({ id: 1 }), b({ id: 2, active: false })], now).map((x) => x.id)).toEqual([1]);
  });
  it('reads admin times as India time', () => {
    expect(istToIso('2026-12-24T10:00')).toBe('2026-12-24T04:30:00.000Z');
    expect(isoToIst('2026-12-24T04:30:00.000Z')).toBe('2026-12-24T10:00');
    expect(istToIso('')).toBeNull();
    expect(istToIso('tomorrow')).toBeUndefined();
  });
  it('only allows links to this site or https', () => {
    expect(safeHref('/try-on')).toBe('/try-on');
    expect(safeHref('/#showcase')).toBe('/#showcase');
    expect(safeHref('https://example.com/a')).toBe('https://example.com/a');
    expect(safeHref('//evil.com')).toBeNull();
    expect(safeHref('javascript:alert(1)')).toBeNull();
    expect(safeHref('http://example.com')).toBeNull();
  });
  it('validates the form', () => {
    expect(parseBanner(from({ kind: 'bar', title: '' })).ok).toBe(false);
    expect(parseBanner(from({ kind: 'bar', title: 'Hi', ctaLabel: 'Go' })).ok).toBe(false); // button text without link
    expect(parseBanner(from({ kind: 'bar', title: 'Hi', startsAt: '2026-12-24T10:00', endsAt: '2026-12-24T09:00' })).ok).toBe(false);
    const ok = parseBanner(from({ kind: 'card', title: 'Diwali', body: 'Off', ctaHref: '/#showcase', active: 'on' }));
    expect(ok.ok && ok.value).toMatchObject({ kind: 'card', ctaLabel: 'See more', active: true });
    const bar = parseBanner(from({ kind: 'bar', title: 'Hi', body: 'ignored' }));
    expect(bar.ok && bar.value.body).toBe('');
  });
});

describe('reviews', () => {
  const good = { consent: 'on', name: 'Priya S.', rating: '5', text: 'Lovely ring, quick delivery.', reviewedOn: '2026-11', source: 'Google', visible: 'on' };
  const now = new Date('2026-12-20T00:00:00Z');
  it('needs the owner to confirm the review is real and agreed to', () => {
    expect(parseReview(from({ ...good, consent: undefined }), now).ok).toBe(false);
    expect(parseReview(from(good), now).ok).toBe(true);
  });
  it('rejects bad ratings, short text and future months', () => {
    expect(parseReview(from({ ...good, rating: '6' }), now).ok).toBe(false);
    expect(parseReview(from({ ...good, text: 'ok' }), now).ok).toBe(false);
    expect(parseReview(from({ ...good, reviewedOn: '2027-01' }), now).ok).toBe(false);
  });
  it('falls back to "Other" for an unknown source and respects hidden', () => {
    const r = parseReview(from({ ...good, source: 'Facebook', visible: 'off' }), now);
    expect(r.ok && r.value).toMatchObject({ source: 'Other', visible: false });
  });
});

describe('enquiries', () => {
  it('needs a name and a callable number', () => {
    expect(parseEnquiry(from({ source: 'piece', name: 'A', phone: '9876543210' })).ok).toBe(false);
    expect(parseEnquiry(from({ source: 'piece', name: 'Asha', phone: '12345' })).ok).toBe(false);
    expect(parseEnquiry(from({ source: 'piece', name: 'Asha', phone: '98765 43210' })).ok).toBe(true);
  });
  it('needs a message on the callback form only', () => {
    expect(parseEnquiry(from({ source: 'contact', name: 'Asha', phone: '9876543210', message: '' })).ok).toBe(false);
    expect(parseEnquiry(from({ source: 'bag', name: 'Asha', phone: '9876543210', message: '' })).ok).toBe(true);
  });
  it('cleans the product code and an unknown source', () => {
    const r = parseEnquiry(from({ source: 'evil', name: 'Asha', phone: '9876543210', message: 'hello', productId: 'RG-1<script>' }));
    expect(r.ok && r.value).toMatchObject({ source: 'contact', productId: 'RG-1script' });
  });
  it('masks customer details for the public demo', () => {
    expect(maskName('Asha Patel')).toBe('A••• P••••');
    expect(maskPhone('+91 98765 43210')).toBe('••••• •210');
    expect(maskEmail('asha@example.com')).toBe('a•••@example.com');
  });
});
