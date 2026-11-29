/**
 * Automatically remove paper/light background from a signature image in-browser
 * using an HTML5 canvas, boost ink contrast, and crop transparent margins.
 * Returns a transparent PNG data URL.
 */
export function removeSignatureBackground(imageSrc) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (!w || !h) {
        resolve(imageSrc);
        return;
      }

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;

      // Sample border pixels to estimate the paper background luminance
      const borderLums = [];
      for (let x = 0; x < w; x++) {
        for (const y of [0, h - 1]) {
          const idx = (y * w + x) * 4;
          if (data[idx + 3] > 20) {
            borderLums.push(0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]);
          }
        }
      }
      for (let y = 0; y < h; y++) {
        for (const x of [0, w - 1]) {
          const idx = (y * w + x) * 4;
          if (data[idx + 3] > 20) {
            borderLums.push(0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]);
          }
        }
      }

      // If image already has mostly transparent borders, return as-is
      if (borderLums.length < (w + h) * 0.3) {
        resolve(imageSrc);
        return;
      }

      borderLums.sort((a, b) => a - b);
      const medianBgLum = borderLums[Math.floor(borderLums.length * 0.5)] || 220;
      const cutoffHigh = Math.max(130, medianBgLum - 28);
      const cutoffLow = Math.max(60, cutoffHigh - 48);

      let minX = w;
      let minY = h;
      let maxX = -1;
      let maxY = -1;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const idx = (y * w + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const origA = data[idx + 3];

          if (origA === 0) continue;

          const lum = 0.299 * r + 0.587 * g + 0.114 * b;

          if (lum >= cutoffHigh) {
            data[idx + 3] = 0;
          } else {
            let alphaFactor = 1;
            if (lum > cutoffLow) {
              alphaFactor = (cutoffHigh - lum) / (cutoffHigh - cutoffLow);
            }
            const newAlpha = Math.round(origA * alphaFactor);
            data[idx + 3] = newAlpha;

            // Darken ink slightly for crispness
            const darken = 0.72;
            data[idx] = Math.round(r * darken);
            data[idx + 1] = Math.round(g * darken);
            data[idx + 2] = Math.round(b * darken);

            if (newAlpha > 20) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);

      // Auto-trim transparent padding around signature ink
      if (maxX > minX && maxY > minY) {
        const pad = 6;
        const cropX = Math.max(0, minX - pad);
        const cropY = Math.max(0, minY - pad);
        const cropW = Math.min(w - cropX, maxX - minX + 1 + pad * 2);
        const cropH = Math.min(h - cropY, maxY - minY + 1 + pad * 2);

        const trimmed = document.createElement('canvas');
        trimmed.width = cropW;
        trimmed.height = cropH;
        const tCtx = trimmed.getContext('2d');
        tCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
        resolve(trimmed.toDataURL('image/png'));
      } else {
        resolve(canvas.toDataURL('image/png'));
      }
    };
    img.onerror = () => reject(new Error('Failed to process signature image.'));
    img.src = imageSrc;
  });
}

