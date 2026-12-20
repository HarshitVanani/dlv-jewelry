import { isAdmin } from '@/lib/server/auth';
import { photoProblem, savePhoto } from '@/lib/server/photos';

/**
 * Upload one product photo (already resized in the browser).
 * Admin only. Form fields: file, productId. Returns { url }.
 */
export async function POST(req: Request) {
  if (!(await isAdmin())) return Response.json({ error: 'Please sign in again.' }, { status: 401 });
  try {
    const form = await req.formData();
    const file = form.get('file');
    const productId = String(form.get('productId') ?? 'misc');
    if (!(file instanceof File)) return Response.json({ error: 'No photo received.' }, { status: 400 });
    const problem = photoProblem(file);
    if (problem) return Response.json({ error: problem }, { status: 400 });
    const url = await savePhoto(productId, file);
    return Response.json({ url });
  } catch (e) {
    console.error('photo upload failed', e);
    return Response.json({ error: 'Upload failed. Please try again.' }, { status: 500 });
  }
}
