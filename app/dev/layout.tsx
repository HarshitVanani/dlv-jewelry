import { notFound } from 'next/navigation';

/** Developer tools (render studio images, preview the scroll film). Local only. */
export default function DevLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === 'production') notFound();
  return children;
}
