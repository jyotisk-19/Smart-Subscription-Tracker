import { Subscription } from '@/types';

function toRow(sub: any) {
  return {
    Name: sub.name,
    Amount: sub.amount,
    Currency: sub.currency,
    'Due Date': sub.dueDate || sub.due_date,
    'Interval Value': sub.intervalValue ?? sub.interval_value,
    'Interval Unit': sub.intervalUnit ?? sub.interval_unit,
    Category: sub.category?.name || '',
    'Payment Method': sub.paymentMethod?.name || sub.account || '',
    Autopay: sub.autopay ? 'Yes' : 'No',
    Notify: sub.notify ? 'Yes' : 'No',
    Status: sub.status || 'active',
    Tags: Array.isArray(sub.tags) ? sub.tags.join(', ') : '',
  };
}

export function exportToCSV(subscriptions: any[], filename = 'subscriptions.csv') {
  const rows = subscriptions.map(toRow);
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escape = (v: any) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => escape((r as any)[h])).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, filename);
}

export async function exportToExcel(subscriptions: any[], filename = 'subscriptions.xlsx') {
  const XLSX = await import('xlsx');
  const rows = subscriptions.map(toRow);
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Subscriptions');
  XLSX.writeFile(workbook, filename);
}

export async function exportToPDF(subscriptions: any[], filename = 'subscriptions.pdf') {
  const { jsPDF } = await import('jspdf');
  const autoTable = (await import('jspdf-autotable')).default;

  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text('Subscription Report', 14, 18);
  doc.setFontSize(10);
  doc.setTextColor(120);
  doc.text(`Generated ${new Date().toLocaleDateString()}`, 14, 24);

  const rows = subscriptions.map(toRow);
  const headers = rows.length > 0 ? Object.keys(rows[0]) : [];

  autoTable(doc, {
    startY: 30,
    head: [headers],
    body: rows.map((r) => headers.map((h) => String((r as any)[h] ?? ''))),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [3, 218, 198], textColor: [10, 10, 10] },
  });

  doc.save(filename);
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export interface ImportedSubscriptionRow {
  name: string;
  amount: number;
  dueDate: string;
  intervalValue: number;
  intervalUnit: string;
  currency: string;
  autopay: boolean;
  notify: boolean;
  tags: string[];
}

const HEADER_ALIASES: Record<string, keyof ImportedSubscriptionRow> = {
  name: 'name',
  amount: 'amount',
  price: 'amount',
  duedate: 'dueDate',
  'due date': 'dueDate',
  billingdate: 'dueDate',
  intervalvalue: 'intervalValue',
  'interval value': 'intervalValue',
  intervalunit: 'intervalUnit',
  'interval unit': 'intervalUnit',
  currency: 'currency',
  autopay: 'autopay',
  notify: 'notify',
  tags: 'tags',
};

export async function parseSubscriptionsCSV(file: File): Promise<ImportedSubscriptionRow[]> {
  const Papa = (await import('papaparse')).default;
  const text = await file.text();

  return new Promise((resolve, reject) => {
    Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h: string) => h.trim().toLowerCase(),
      complete: (results: any) => {
        try {
          const rows: ImportedSubscriptionRow[] = (results.data as any[]).map((raw) => {
            const mapped: Partial<ImportedSubscriptionRow> = {};
            Object.entries(raw).forEach(([key, value]) => {
              const target = HEADER_ALIASES[key];
              if (!target) return;
              (mapped as any)[target] = value;
            });

            return {
              name: String(mapped.name || '').trim(),
              amount: parseFloat(String(mapped.amount || '0')) || 0,
              dueDate: mapped.dueDate ? new Date(mapped.dueDate as any).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
              intervalValue: parseInt(String(mapped.intervalValue || '1'), 10) || 1,
              intervalUnit: String(mapped.intervalUnit || 'months').toLowerCase(),
              currency: String(mapped.currency || 'default'),
              autopay: /^(yes|true|1)$/i.test(String(mapped.autopay || '')),
              notify: /^(yes|true|1)$/i.test(String(mapped.notify || '')),
              tags: mapped.tags ? String(mapped.tags).split(',').map((t) => t.trim()).filter(Boolean) : [],
            };
          }).filter((r) => r.name);
          resolve(rows);
        } catch (e) {
          reject(e);
        }
      },
      error: (err: any) => reject(err),
    });
  });
}
