import html2canvas from 'html2canvas';
import { TEMPLATE_WIDTH, TEMPLATE_HEIGHT } from '../utils/constants';

/**
 * Wait for fonts and all <img> elements inside a container to finish loading.
 */
async function waitForAssets(container) {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  const imgs = Array.from(container.querySelectorAll('img'));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise((resolve) => {
        img.onload = resolve;
        img.onerror = resolve;
      });
    })
  );
  // Small frame delay to ensure paint settles
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 40)));
}

/**
 * Capture a card DOM element (rendered at 1024x647) into a high-resolution canvas.
 */
export async function captureCardCanvas(cardElement) {
  if (!cardElement) {
    throw new Error('Card element is not ready for export.');
  }

  await waitForAssets(cardElement);

  return html2canvas(cardElement, {
    scale: 2,
    useCORS: true,
    allowTaint: true,
    backgroundColor: null,
    width: TEMPLATE_WIDTH,
    height: TEMPLATE_HEIGHT,
    logging: false,
  });
}

/**
 * Export a card DOM element as a high-resolution PNG download.
 */
export async function exportCardAsPng(cardElement, fileName = 'id-card.png') {
  const canvas = await captureCardCanvas(cardElement);
  const dataUrl = canvas.toDataURL('image/png', 1.0);
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  link.click();
}
