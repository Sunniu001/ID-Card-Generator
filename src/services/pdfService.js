import { jsPDF } from 'jspdf';
import { CARD_WIDTH_MM, CARD_HEIGHT_MM } from '../utils/constants';
import { captureCardCanvas } from './exportService';

/**
 * Create a new jsPDF document configured for exact CR80 landscape dimensions (85.6 x 54 mm).
 */
export function createCR80PdfDocument() {
  return new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [CARD_WIDTH_MM, CARD_HEIGHT_MM],
    compress: true,
  });
}

/**
 * Generate and download a 2-page CR80 PDF (Front + Back) for a single employee.
 */
export async function generateSingleEmployeePdf(employee, frontElement, backElement) {
  const frontCanvas = await captureCardCanvas(frontElement);
  const backCanvas = await captureCardCanvas(backElement);

  const frontImg = frontCanvas.toDataURL('image/png', 1.0);
  const backImg = backCanvas.toDataURL('image/png', 1.0);

  const doc = createCR80PdfDocument();
  doc.addImage(frontImg, 'PNG', 0, 0, CARD_WIDTH_MM, CARD_HEIGHT_MM, undefined, 'FAST');
  doc.addPage([CARD_WIDTH_MM, CARD_HEIGHT_MM], 'landscape');
  doc.addImage(backImg, 'PNG', 0, 0, CARD_WIDTH_MM, CARD_HEIGHT_MM, undefined, 'FAST');

  const safeId = (employee?.id || 'employee').replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileName = `${safeId}_ID_Card.pdf`;
  doc.save(fileName);
  return fileName;
}

/**
 * Generate a multi-page CR80 PDF (Front + Back per employee) for a list of employees.
 * Uses renderEmployeeCallback(employee) which mounts/updates the off-screen card elements
 * and returns { frontElement, backElement }.
 */
export async function generateBulkEmployeesPdf(
  employees = [],
  renderEmployeeCallback,
  onProgress = () => {}
) {
  if (!employees.length) {
    throw new Error('No employees selected for bulk PDF export.');
  }

  const doc = createCR80PdfDocument();
  let pagesAdded = 0;
  let successCount = 0;
  const errors = [];

  for (let i = 0; i < employees.length; i++) {
    const emp = employees[i];
    onProgress({
      current: i + 1,
      total: employees.length,
      employee: emp,
    });

    try {
      const { frontElement, backElement } = await renderEmployeeCallback(emp);
      const frontCanvas = await captureCardCanvas(frontElement);
      const backCanvas = await captureCardCanvas(backElement);

      const frontImg = frontCanvas.toDataURL('image/png', 1.0);
      const backImg = backCanvas.toDataURL('image/png', 1.0);

      if (pagesAdded > 0) {
        doc.addPage([CARD_WIDTH_MM, CARD_HEIGHT_MM], 'landscape');
      }
      doc.addImage(frontImg, 'PNG', 0, 0, CARD_WIDTH_MM, CARD_HEIGHT_MM, undefined, 'FAST');
      pagesAdded += 1;

      doc.addPage([CARD_WIDTH_MM, CARD_HEIGHT_MM], 'landscape');
      doc.addImage(backImg, 'PNG', 0, 0, CARD_WIDTH_MM, CARD_HEIGHT_MM, undefined, 'FAST');
      pagesAdded += 1;

      successCount += 1;
    } catch (err) {
      errors.push({
        id: emp?.id || `Row ${i + 1}`,
        name: emp?.name || 'Unknown',
        message: err?.message || 'Failed to render card.',
      });
    }
  }

  if (successCount === 0) {
    throw new Error('All selected cards failed to export.');
  }

  const dateTag = new Date().toISOString().slice(0, 10);
  const fileName = `Employee_ID_Cards_${dateTag}.pdf`;
  doc.save(fileName);

  return { successCount, errors, fileName };
}
