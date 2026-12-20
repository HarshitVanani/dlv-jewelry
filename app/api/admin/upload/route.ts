import { DEMO_MESSAGE, getRole } from '@/lib/server/auth';
import { logEvent } from '@/lib/server/log';
import { photoProblem, savePhoto } from '@/lib/server/photos';

/**
 * Upload one product photo (already resized in the browser).
 * Admin only. Form fields: file, productId. Returns { url }.
 */
export async function POST(req: Request) {
  const role = await getRole();
  if (!role) return Response.json({ error: 'Please sign in again.' }, { status: 401 });
  if (role === 'demo') return Response.json({ error: DEMO_MESSAGE }, { status: 403 }); // the demo never stores files
  try {
    const form = await req.formData();
    const file = form.get('file');
    const productId = String(form.get('productId') ?? 'misc');
    if (!(file instanceof File)) return Response.json({ error: 'No photo received.' }, { status: 400 });
    const problem = photoProblem(file);
    if (problem) return Response.json({ error: problem }, { status: 400 });
    const url = await savePhoto(productId, file);
    logEvent('photo.upload', { productId: productId.slice(0, 48), bytes: file.size });
    return Response.json({ url });
  } catch (e) {
    console.error('photo upload failed', e);
    return Response.json({ error: 'Upload failed. Please try again.' }, { status: 500 });
  }
}
