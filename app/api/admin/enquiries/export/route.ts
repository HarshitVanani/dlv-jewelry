import ExcelJS from 'exceljs';
import { getRole } from '@/lib/server/auth';
import { listEnquiries } from '@/lib/server/site';
import { logEvent } from '@/lib/server/log';
import { ENQUIRY_SOURCE_LABEL } from '@/lib/site-content';

export const dynamic = 'force-dynamic';

/** Every enquiry as an Excel file (owner only: it holds customers' phone numbers). */
export async function GET() {
  const role = await getRole();
  if (!role) return new Response('Please sign in', { status: 401 });
  if (role === 'demo') return new Response('The read-only demo cannot export data.', { status: 403 });
  const list = await listEnquiries('all', 5000);
  const wb = new ExcelJS.Workbook();
  wb.creator = 'DLV Jewellery admin';
  const ws = wb.addWorksheet('Enquiries', { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = [
    { header: 'Received (India time)', key: 'at', width: 20 }, { header: 'From', key: 'source', width: 18 }, { header: 'Status', key: 'status', width: 11 },
    { header: 'Name', key: 'name', width: 22 }, { header: 'Phone', key: 'phone', width: 16 }, { header: 'Email', key: 'email', width: 26 },
    { header: 'Message', key: 'message', width: 50 }, { header: 'Piece', key: 'piece', width: 12 }, { header: 'Details', key: 'details', width: 60 },
    { header: 'Your note', key: 'note', width: 40 },
  ];
  // a cell starting with = + - @ would run as a formula in Excel: prefix it
  const safe = (v: string) => (/^[=+\-@\t\r]/.test(v) ? `'${v}` : v);
  for (const e of list) {
    ws.addRow({
      at: new Date(e.at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }), source: ENQUIRY_SOURCE_LABEL[e.source], status: e.status,
      name: safe(e.name), phone: safe(e.phone), email: safe(e.email), message: safe(e.message), piece: e.productId, details: safe(e.details), note: safe(e.note),
    });
  }
  ws.getRow(1).font = { bold: true };
  ws.getColumn('message').alignment = { wrapText: true, vertical: 'top' };
  ws.getColumn('details').alignment = { wrapText: true, vertical: 'top' };
  const buf = await wb.xlsx.writeBuffer();
  logEvent('admin.export.enquiries', { rows: list.length });
  const day = new Date().toISOString().slice(0, 10);
  return new Response(buf as ArrayBuffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="DLV-enquiries-${day}.xlsx"`,
      'Cache-Control': 'no-store',
    },
  });
}
