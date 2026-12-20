'use client';

/** Last-resort error page, used if the whole layout fails. Keeps its own <html>. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f8f3eb', color: '#2b231e', fontFamily: 'Georgia, serif', textAlign: 'center' }}>
        <div>
          <h1 style={{ fontWeight: 300, fontSize: 40 }}>Something went wrong</h1>
          <p style={{ fontFamily: 'system-ui, sans-serif', color: '#7a6d60' }}>Please try again in a moment.</p>
          <button type="button" onClick={reset} style={{ marginTop: 16, height: 44, padding: '0 24px', background: '#2b231e', color: '#f8f3eb', border: 0, cursor: 'pointer' }}>Try again</button>
        </div>
      </body>
    </html>
  );
}
