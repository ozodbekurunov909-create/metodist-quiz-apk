import { type DocumentChunk, splitIntoStudyChunks } from './chunks';

export type SupportedImportKind = 'pdf' | 'docx' | 'pptx' | 'image' | 'text';

export interface ImportBatchResult {
  fileName: string;
  kind: SupportedImportKind;
  chunks: DocumentChunk[];
  warnings: string[];
}

export function detectImportKind(file: File): SupportedImportKind | null {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.pdf') || file.type === 'application/pdf') return 'pdf';
  if (lower.endsWith('.docx')) return 'docx';
  if (lower.endsWith('.pptx')) return 'pptx';
  if (file.type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(lower)) {
    return 'image';
  }
  if (
    file.type.startsWith('text/') ||
    lower.endsWith('.txt') ||
    lower.endsWith('.md')
  ) {
    return 'text';
  }
  return null;
}

/**
 * Rasm sifati (o'lcham/aniqlik) bo'yicha tezkor tekshiruv.
 * Juda kichik yoki xira rasm bo'lsa ogohlantiradi.
 */
export async function checkImageQuality(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      if (img.width < 600 || img.height < 600) {
        resolve("Rasm o'lchami kichik — matn OCR da xato o'qilishi mumkin.");
        return;
      }
      if (file.size < 25_000) {
        resolve('Rasm hajmi juda kichik — xiralik ehtimoli bor.');
        return;
      }
      resolve(null);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve("Rasmni o'qib bo'lmadi, qayta yuklang.");
    };
    img.src = url;
  });
}

/**
 * Parser natijasini yagona DocumentChunk massiviga aylantiruvchi adapter.
 */
export async function buildImportBatch(
  file: File,
  extractedPages: { pageOrSlide: number | null; text: string }[],
): Promise<ImportBatchResult | null> {
  const kind = detectImportKind(file);
  if (!kind) return null;

  const warnings: string[] = [];
  if (kind === 'image') {
    const qWarn = await checkImageQuality(file);
    if (qWarn) warnings.push(qWarn);
  }

  const chunks: DocumentChunk[] = [];
  for (const page of extractedPages) {
    const trimmed = page.text.trim();
    if (!trimmed) {
      warnings.push(
        `${file.name} (${page.pageOrSlide ?? 'sahifa'}): matn topilmadi.`,
      );
      continue;
    }
    chunks.push(...splitIntoStudyChunks(file.name, page.pageOrSlide, trimmed));
  }

  return { fileName: file.name, kind, chunks, warnings };
}
