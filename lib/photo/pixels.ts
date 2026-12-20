'use client';

/**
 * Reading the pixels of an uploaded photo (to recolour it or cut it out) needs the
 * image to come from our own site. Photos in Vercel Blob are served through the
 * built-in image optimiser (/_next/image), which also shrinks them.
 */
export function pixelSrc(url: string, width = 1200) {
  if (/^https?:\/\//.test(url)) return `/_next/image?url=${encodeURIComponent(url)}&w=${width}&q=75`;
  return url; // /_uploads/... (local) or data:/blob: URLs are already same-origin
}

const cache = new Map<string, Promise<HTMLImageElement>>();

export function loadImage(url: string, width = 1200): Promise<HTMLImageElement> {
  const src = pixelSrc(url, width);
  let p = cache.get(src);
  if (!p) {
    p = new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => { cache.delete(src); reject(new Error('Photo could not be loaded')); };
      img.src = src;
    });
    cache.set(src, p);
  }
  return p;
}

/** Draw an image onto a canvas no larger than `max` px on its long side. */
export function toCanvas(img: HTMLImageElement, max = 1200) {
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.naturalWidth * k));
  c.height = Math.max(1, Math.round(img.naturalHeight * k));
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return { c, ctx };
}
