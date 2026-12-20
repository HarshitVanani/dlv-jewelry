'use client';

/**
 * Browser side of photo uploads: shrink a phone photo to a web-friendly size
 * (longest side 1600 px, JPEG ~85%) and send it to /api/admin/upload.
 */
export async function shrinkPhoto(file: File, maxSide = 1600, quality = 0.85): Promise<File> {
  if (!file.type.startsWith('image/')) throw new Error(`${file.name} is not a photo`);
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error(`${file.name}: this photo format can't be read here (try JPG or PNG)`);
  }
  const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d')!;
  g.fillStyle = '#ffffff'; // transparent PNGs get a clean white background
  g.fillRect(0, 0, w, h);
  g.imageSmoothingQuality = 'high';
  g.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', quality));
  if (!blob) throw new Error(`${file.name}: could not be resized`);
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
}

export async function uploadPhoto(file: File, productId: string): Promise<string> {
  const small = await shrinkPhoto(file);
  const form = new FormData();
  form.append('file', small);
  form.append('productId', productId);
  const res = await fetch('/api/admin/upload', { method: 'POST', body: form });
  const d = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !d.url) throw new Error(d.error ?? 'Upload failed');
  return d.url;
}
