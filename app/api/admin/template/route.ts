import ExcelJS from 'exceljs';
import { isAdmin } from '@/lib/server/auth';

/** A ready-to-fill Excel template for importing products (admin only). */
export async function GET() {
  if (!(await isAdmin())) return new Response('Please sign in', { status: 401 });
  const wb = new ExcelJS.Workbook();
  wb.creator = 'DLV Jewellery admin';
  const ws = wb.addWorksheet('Products', { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = [
    { header: 'Code', key: 'code', width: 12 },
    { header: 'Name', key: 'name', width: 28 },
    { header: 'Type', key: 'type', width: 16 },
    { header: 'Diamond shape', key: 'shape', width: 14 },
    { header: 'Metal', key: 'metal', width: 12 },
    { header: 'Purity', key: 'purity', width: 9 },
    { header: 'Net Wt (g)', key: 'wt', width: 11 },
    { header: 'Diamond Ct', key: 'ct', width: 11 },
    { header: 'Diamond Pcs', key: 'pcs', width: 12 },
    { header: 'Diamond Value (₹)', key: 'dval', width: 17 },
    { header: 'Making (₹/g)', key: 'mc', width: 13 },
    { header: 'Stock', key: 'stock', width: 8 },
    { header: 'Label', key: 'label', width: 11 },
    { header: 'Description', key: 'desc', width: 40 },
    { header: 'Photos', key: 'photos', width: 26 },
    { header: 'Show on website', key: 'show', width: 15 },
  ];
  ws.addRow({ code: 'RG-101', name: 'Majestic Halo Ring', type: 'Ring', shape: 'Round', metal: 'Rose gold', purity: '14KT', wt: 2.6, ct: 1.42, pcs: 17, dval: 42000, mc: 1400, stock: 3, label: 'Bestseller', desc: 'A round brilliant circled by a halo of smaller stones.', photos: 'RG-101.jpg, RG-101-2.jpg', show: 'Yes' });
  ws.addRow({ code: 'ER-205', name: 'Everyday Solitaire Studs', type: 'Stud earrings', shape: 'Round', metal: 'Yellow gold', purity: '18KT', wt: 1.6, ct: 1.0, pcs: 2, dval: 30000, mc: 1300, stock: 5, label: '', desc: 'Two half-carat brilliants in four-claw baskets.', photos: '', show: 'Yes' });
  const head = ws.getRow(1);
  head.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  head.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2B231E' } };
  head.height = 22;

  const help = wb.addWorksheet('How to fill');
  help.columns = [{ width: 22 }, { width: 90 }];
  [
    ['Column', 'What to write'],
    ['Code', 'Your design / item number, e.g. RG-101. Same code again later = that product is updated.'],
    ['Type', 'Ring, Stud earrings, Drop earrings, Pendant, Necklace, Bracelet, Bangle…'],
    ['Metal', 'Yellow gold, Rose gold or White gold (YG / RG / WG also fine).'],
    ['Purity', '14KT, 18KT or 22KT (585 / 750 / 916 also fine).'],
    ['Net Wt (g)', 'Gold weight only, in grams. If you only have gross weight, use a "Gross Wt" column instead.'],
    ['Diamond Value (₹)', 'Total for all stones. Or use a "Dia Rate/Ct" column and it is worked out.'],
    ['Making (₹/g)', 'Making charge per gram of gold.'],
    ['Photos', 'File names of the photos you upload with the sheet. Or skip this column and name photos after the code: RG-101.jpg, RG-101-2.jpg…'],
    ['Price', 'Not needed: every price is worked out from today’s gold rate.'],
  ].forEach((r, i) => { const row = help.addRow(r); if (i === 0) row.font = { bold: true }; });

  const buf = await wb.xlsx.writeBuffer();
  return new Response(buf as ArrayBuffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="DLV-products-template.xlsx"',
      'Cache-Control': 'no-store',
    },
  });
}
