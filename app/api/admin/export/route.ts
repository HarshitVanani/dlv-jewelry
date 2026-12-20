import ExcelJS from 'exceljs';
import { getRole } from '@/lib/server/auth';
import { getAllProducts } from '@/lib/server/catalog';
import { METAL_LABEL } from '@/lib/catalog';
import { logEvent } from '@/lib/server/log';

export const dynamic = 'force-dynamic';

/**
 * Backup: every product as an Excel file in the same layout as the import
 * template. Importing this file again restores the products (photos are kept
 * as web addresses, so they come back without re-uploading).
 */
export async function GET() {
  const role = await getRole();
  if (!role) return new Response('Please sign in', { status: 401 });
  if (role === 'demo') return new Response('The read-only demo cannot export data.', { status: 403 });
  const products = await getAllProducts();
  const wb = new ExcelJS.Workbook();
  wb.creator = 'DLV Jewellery admin';
  const ws = wb.addWorksheet('Products', { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = [
    { header: 'Code', key: 'code', width: 16 }, { header: 'Name', key: 'name', width: 28 }, { header: 'Type', key: 'type', width: 14 },
    { header: 'Diamond shape', key: 'shape', width: 12 }, { header: 'Metal', key: 'metal', width: 12 }, { header: 'Purity', key: 'purity', width: 8 },
    { header: 'Net Wt (g)', key: 'wt', width: 10 }, { header: 'Diamond Ct', key: 'ct', width: 10 }, { header: 'Diamond Pcs', key: 'pcs', width: 11 },
    { header: 'Diamond Value (₹)', key: 'dval', width: 16 }, { header: 'Making (₹/g)', key: 'mc', width: 12 }, { header: 'Stock', key: 'stock', width: 8 },
    { header: 'Label', key: 'label', width: 11 }, { header: 'Description', key: 'desc', width: 50 },
    { header: 'Halo', key: 'halo', width: 7 }, { header: 'Pave', key: 'pave', width: 7 }, { header: 'Sides', key: 'sides', width: 7 }, { header: 'Flower', key: 'flower', width: 7 },
    { header: 'Show on website', key: 'show', width: 14 }, { header: 'Photos', key: 'photos', width: 60 },
  ];
  const TYPE = { ring: 'Ring', studs: 'Stud earrings', drops: 'Drop earrings', pendant: 'Pendant', bracelet: 'Bracelet' } as const;
  const yn = (b?: boolean) => (b ? 'Yes' : 'No');
  for (const p of products) {
    ws.addRow({
      code: p.id, name: p.name, type: p.opts?.hoop ? 'Hoop earrings' : TYPE[p.kind], shape: p.shape, metal: METAL_LABEL[p.metal], purity: `${p.karat}KT`,
      wt: p.goldWeight, ct: p.stoneCarat, pcs: p.stoneCount, dval: p.stoneValue, mc: p.makingPerGram, stock: p.stock ?? '', label: p.tag ?? '',
      desc: p.description, halo: yn(p.opts?.halo), pave: yn(p.opts?.pave), sides: yn(p.opts?.sides), flower: yn(p.opts?.flower),
      show: yn(p.visible), photos: (p.images ?? []).join(', '),
    });
  }
  ws.getRow(1).font = { bold: true };
  const buf = await wb.xlsx.writeBuffer();
  logEvent('admin.export', { products: products.length });
  const day = new Date().toISOString().slice(0, 10);
  return new Response(buf as ArrayBuffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="DLV-products-backup-${day}.xlsx"`,
      'Cache-Control': 'no-store',
    },
  });
}
