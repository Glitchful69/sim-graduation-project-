// OWNER: P3. Temporary bridge for PDF export.
// TODO(P4): when P4 ships `exportTextToPdf` in src/lib/p4/pdf-export.ts, replace this whole file with:
//   export { exportTextToPdf } from "@/lib/p4/pdf-export";
// (and align the call in LetterResult.tsx with P4's signature). Until then this minimal jsPDF
// version keeps the feature working. It runs in the browser only (dynamic import).
export async function exportTextToPdf(text: string, filename: string): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 56;
  const lineHeight = 16;
  const width = doc.internal.pageSize.getWidth() - margin * 2;
  const bottom = doc.internal.pageSize.getHeight() - margin;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  let y = margin;
  for (const paragraph of text.replace(/\r\n/g, "\n").split("\n")) {
    const lines: string[] = paragraph.trim() ? doc.splitTextToSize(paragraph, width) : [""];
    for (const line of lines) {
      if (y > bottom) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += lineHeight;
    }
  }
  doc.save(filename.toLowerCase().endsWith(".pdf") ? filename : `${filename}.pdf`);
}
