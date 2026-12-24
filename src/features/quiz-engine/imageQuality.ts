import type { ImageQualityReport } from './types';

export interface ImageRawMetrics {
  width: number;
  height: number;
  brightness: number; // 0..255 mean luminance
  contrast: number; // 0..128 std dev of luminance
  sharpness: number; // variance of simple horizontal/vertical gradient
}

/**
 * Pure threshold classifier for OCR image readability.
 */
export function assessImageQualityMetrics(
  metrics: ImageRawMetrics,
): ImageQualityReport {
  const warnings: string[] = [];

  if (metrics.width < 800 || metrics.height < 600) {
    warnings.push(
      `Rasm aniqligi past (${metrics.width}×${metrics.height}px). OCR natijasi xato chiqmasligi uchun kamida 1000px kenglikdagi aniqroq surat yuklang.`,
    );
  }
  if (metrics.brightness < 55) {
    warnings.push(
      'Rasm juda qorong‘i. Matnni aniqroq o‘qish uchun yorug‘roq joyda qayta suratga oling.',
    );
  } else if (metrics.brightness > 228) {
    warnings.push(
      'Rasm haddan tashqari yorug‘ (oqarib ketgan). Yaltirashni kamaytirib qayta yuklang.',
    );
  }
  if (metrics.contrast < 28) {
    warnings.push(
      'Matn va fon orasidagi kontrast past. Qog‘oz tekis va soya tushmagan holda suratga oling.',
    );
  }
  if (metrics.sharpness < 140) {
    warnings.push(
      'Rasm xira yoki fokusdan chiqqan ko‘rinadi. OCR xatolari oldini olish uchun kamerani barqaror ushlab qayta oling.',
    );
  }

  return {
    isLowQuality: warnings.length > 0,
    warnings,
    metrics: {
      width: metrics.width,
      height: metrics.height,
      brightness: Math.round(metrics.brightness),
      contrast: Math.round(metrics.contrast),
      sharpness: Math.round(metrics.sharpness),
    },
  };
}

/**
 * Inspects an uploaded image file on an offscreen canvas to warn early about
 * blurry, dark, washed-out, or low-resolution OCR scans.
 */
export async function inspectImageQuality(
  dataUrl: string,
): Promise<ImageQualityReport | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const sampleMax = 320;
        const scale = Math.min(1, sampleMax / Math.max(img.width, img.height));
        const sw = Math.max(16, Math.round(img.width * scale));
        const sh = Math.max(16, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = sw;
        canvas.height = sh;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, sw, sh);
        const { data } = ctx.getImageData(0, 0, sw, sh);

        const count = sw * sh;
        const gray = new Float32Array(count);
        let sum = 0;

        for (let i = 0; i < count; i += 1) {
          const offset = i * 4;
          const lum =
            0.299 * data[offset] +
            0.587 * data[offset + 1] +
            0.114 * data[offset + 2];
          gray[i] = lum;
          sum += lum;
        }

        const mean = sum / count;
        let varSum = 0;
        for (let i = 0; i < count; i += 1) {
          const d = gray[i] - mean;
          varSum += d * d;
        }
        const std = Math.sqrt(varSum / count);

        // Simple Laplacian-like sharpness estimate on interior pixels.
        let edgeSum = 0;
        let edgeSq = 0;
        let edgeCount = 0;
        for (let y = 1; y < sh - 1; y += 1) {
          for (let x = 1; x < sw - 1; x += 1) {
            const idx = y * sw + x;
            const lap =
              4 * gray[idx] -
              gray[idx - 1] -
              gray[idx + 1] -
              gray[idx - sw] -
              gray[idx + sw];
            edgeSum += lap;
            edgeSq += lap * lap;
            edgeCount += 1;
          }
        }
        const edgeMean = edgeCount > 0 ? edgeSum / edgeCount : 0;
        const sharpness =
          edgeCount > 0 ? edgeSq / edgeCount - edgeMean * edgeMean : 0;

        resolve(
          assessImageQualityMetrics({
            width: img.width,
            height: img.height,
            brightness: mean,
            contrast: std,
            sharpness,
          }),
        );
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}
