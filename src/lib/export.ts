import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export function exportPDF(titulo: string, data: Record<string, unknown>) {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(titulo, 14, 20);
  doc.setFontSize(10);
  doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, 14, 28);

  let y = 40;

  for (const [key, value] of Object.entries(data)) {
    if (Array.isArray(value) && value.length > 0 && typeof value[0] === 'object') {
      doc.setFontSize(12);
      doc.text(String(key), 14, y);
      y += 6;

      const headers = Object.keys(value[0] as object);
      autoTable(doc, {
        startY: y,
        head: [headers],
        body: value.map((row) =>
          headers.map((h) => String((row as Record<string, unknown>)[h] ?? ''))
        ),
        margin: { left: 14 },
      });

      y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
    } else if (!Array.isArray(value)) {
      doc.setFontSize(10);
      doc.text(`${key}: ${JSON.stringify(value)}`, 14, y);
      y += 6;
    }

    if (y > 270) {
      doc.addPage();
      y = 20;
    }
  }

  doc.save(`${titulo.replace(/\s/g, '_')}.pdf`);
}

export function exportExcel(filename: string, data: Record<string, unknown>) {
  const wb = XLSX.utils.book_new();

  for (const [key, value] of Object.entries(data)) {
    if (Array.isArray(value) && value.length > 0) {
      const ws = XLSX.utils.json_to_sheet(value);
      XLSX.utils.book_append_sheet(wb, ws, key.slice(0, 31));
    }
  }

  if (wb.SheetNames.length === 0) {
    const ws = XLSX.utils.json_to_sheet([data]);
    XLSX.utils.book_append_sheet(wb, ws, 'Relatorio');
  }

  XLSX.writeFile(wb, `${filename}.xlsx`);
}
