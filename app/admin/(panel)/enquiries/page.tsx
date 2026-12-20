import Link from 'next/link';
import { Download, Inbox } from 'lucide-react';
import { getRole } from '@/lib/server/auth';
import { enquiryCounts, listEnquiries } from '@/lib/server/site';
import { ENQUIRY_STATUSES, maskEmail, maskName, maskPhone, type EnquiryStatus } from '@/lib/site-content';
import EnquiryCard from './EnquiryCard';

export const dynamic = 'force-dynamic';

const TABS: [EnquiryStatus | 'all', string][] = [['new', 'New'], ['contacted', 'Contacted'], ['closed', 'Closed'], ['all', 'All']];

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const sp = await searchParams;
  const status = (TABS.some(([k]) => k === sp.status) ? sp.status : 'new') as EnquiryStatus | 'all';
  const [list, counts, role] = await Promise.all([listEnquiries(status), enquiryCounts(), getRole()]);
  const demo = role === 'demo';
  // the public demo never shows real customers' details
  const shown = demo ? list.map((e) => ({ ...e, name: maskName(e.name), phone: maskPhone(e.phone), email: maskEmail(e.email), message: e.message ? 'Message hidden in the demo.' : '', note: '' })) : list;
  const total = ENQUIRY_STATUSES.reduce((a, s) => a + counts[s], 0);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.35em] uppercase text-dlv-gold">Enquiries</p>
          <h1 className="font-display mt-2 text-4xl font-light">{counts.new ? `${counts.new} new` : 'All caught up'}</h1>
          <p className="mt-1 text-sm text-dlv-muted">From “Ask about this piece”, the bag, the custom ring builder and “Request a callback”.</p>
        </div>
        {!demo && total > 0 && (
          <a href="/api/admin/enquiries/export" className="inline-flex h-11 items-center gap-2 rounded-full border border-dlv-ink/20 bg-white px-5 text-sm hover:border-dlv-ink">
            <Download className="h-4 w-4" /> Download (Excel)
          </a>
        )}
      </div>
      {demo && <p role="status" className="mt-5 rounded-xl bg-dlv-champagne/30 px-4 py-3 text-sm">Demo: names, numbers and messages are hidden to protect customers’ privacy.</p>}

      <nav aria-label="Filter enquiries" className="mt-6 flex flex-wrap gap-2">
        {TABS.map(([k, label]) => (
          <Link key={k} href={`/admin/enquiries?status=${k}`} aria-current={status === k ? 'page' : undefined}
            className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm ring-1 transition ${status === k ? 'bg-dlv-ink text-dlv-ivory ring-dlv-ink' : 'bg-white ring-black/10 hover:ring-black/30'}`}>
            {label} <span className={status === k ? 'text-dlv-champagne' : 'text-dlv-muted'}>{k === 'all' ? total : counts[k]}</span>
          </Link>
        ))}
      </nav>

      {shown.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-black/15 p-10 text-center text-sm text-dlv-muted">
          <Inbox className="mx-auto h-6 w-6 text-dlv-gold" />
          <p className="mt-3">{status === 'new' ? 'No new enquiries. They appear here the moment a customer sends one.' : 'Nothing here.'}</p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">{shown.map((e) => <EnquiryCard key={e.id} e={e} demo={demo} />)}</ul>
      )}
    </div>
  );
}
