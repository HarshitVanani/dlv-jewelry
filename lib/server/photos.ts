import 'server-only';
import { put } from '@vercel/blob';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Saves a product photo and returns its public URL.
 * On Vercel: the "dlv-photos" Blob store (signed in automatically with the
 * project's credentials). On a laptop without the store: public/_uploads, so
 * the admin can be tried locally.
 */
const OK_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
export const MAX_PHOTO_BYTES = 4 * 1024 * 1024;

export function photoProblem(file: File): string | null {
  if (!OK_TYPES.has(file.type)) return `${file.name}: only JPG, PNG, WebP or AVIF photos`;
  if (file.size > MAX_PHOTO_BYTES) return `${file.name}: too large (max 4 MB after resizing)`;
  return null;
}

function safeName(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9.-]+/g, '-').replace(/-+/g, '-').slice(0, 60) || 'photo';
}

export async function savePhoto(productId: string, file: File): Promise<string> {
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : file.type === 'image/avif' ? 'avif' : 'jpg';
  const name = `products/${safeName(productId)}/${safeName(file.name.replace(/\.[^.]+$/, ''))}.${ext}`;
  const onVercel = !!process.env.VERCEL || !!process.env.BLOB_STORE_ID || !!process.env.BLOB_READ_WRITE_TOKEN;
  if (onVercel) {
    const blob = await put(name, file, { access: 'public', addRandomSuffix: true, contentType: file.type, cacheControlMaxAge: 31536000 });
    return blob.url;
  }
  // local fallback (development only)
  const rel = `/_uploads/${Date.now()}-${path.basename(name)}`;
  const dir = path.join(process.cwd(), 'public', '_uploads');
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(process.cwd(), 'public', rel), Buffer.from(await file.arrayBuffer()));
  return rel;
}

/** Photo addresses we accept from the admin: our Blob store (https) or the local dev folder. Max 12. */
export function safeImages(list: unknown): string[] {
  return Array.isArray(list)
    ? list.filter((u): u is string => typeof u === 'string' && (/^https:\/\/[^\s"<>]+$/.test(u) || /^\/_uploads\/[\w.-]+$/.test(u))).slice(0, 12)
    : [];
}
