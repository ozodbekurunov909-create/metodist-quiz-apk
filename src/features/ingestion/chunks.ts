export interface DocumentChunk {
  id: string;
  fileName: string;
  pageOrSlide: number | null;
  text: string;
  lowQuality?: boolean;
}

export function splitIntoStudyChunks(
  fileName: string,
  pageOrSlide: number | null,
  rawText: string,
  maxChars = 1200,
): DocumentChunk[] {
  const cleaned = rawText
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (!cleaned) return [];

  const paragraphs = cleaned.split(/\n\n+/);
  const chunks: DocumentChunk[] = [];
  let buffer = '';
  let index = 1;

  for (const p of paragraphs) {
    if ((buffer + '\n\n' + p).length > maxChars && buffer) {
      chunks.push({
        id: `${fileName}_p${pageOrSlide ?? 0}_c${index++}`,
        fileName,
        pageOrSlide,
        text: buffer.trim(),
      });
      buffer = p;
    } else {
      buffer = buffer ? `${buffer}\n\n${p}` : p;
    }
  }

  if (buffer.trim()) {
    chunks.push({
      id: `${fileName}_p${pageOrSlide ?? 0}_c${index++}`,
      fileName,
      pageOrSlide,
      text: buffer.trim(),
    });
  }

  return chunks;
}

/**
 * Splits a document containing `[Sahifa N]` or `[Slayd N]` markers into
 * page/slide-aware DocumentChunk items by delegating each section to
 * `splitIntoStudyChunks`.
 */
export function splitMarkedDocumentIntoChunks(
  fileName: string,
  rawText: string,
  options?: { maxChars?: number; lowQuality?: boolean },
): DocumentChunk[] {
  const maxChars = options?.maxChars ?? 1200;
  const lowQuality = options?.lowQuality;
  const safeName = fileName.trim() || 'MATN';
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const markerRegex = /\[(?:Sahifa|Slayd|Page|Slide|Саҳифа|Страница)\s+(\d+)\]/gi;
  const matches = Array.from(normalized.matchAll(markerRegex));

  if (matches.length === 0) {
    return splitIntoStudyChunks(safeName, null, normalized, maxChars).map(
      (chunk) => (lowQuality ? { ...chunk, lowQuality: true } : chunk),
    );
  }

  const allChunks: DocumentChunk[] = [];

  // Handle any leading prose before the first marker
  if (matches[0].index && matches[0].index > 0) {
    const preamble = normalized.slice(0, matches[0].index).trim();
    if (preamble) {
      allChunks.push(...splitIntoStudyChunks(safeName, null, preamble, maxChars));
    }
  }

  for (let i = 0; i < matches.length; i += 1) {
    const current = matches[i];
    const pageNum = Number.parseInt(current[1], 10);
    const start = (current.index ?? 0) + current[0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index : normalized.length;
    const sectionText = normalized.slice(start, end).trim();
    if (sectionText) {
      allChunks.push(
        ...splitIntoStudyChunks(
          safeName,
          Number.isFinite(pageNum) ? pageNum : null,
          sectionText,
          maxChars,
        ),
      );
    }
  }

  return lowQuality
    ? allChunks.map((chunk) => ({ ...chunk, lowQuality: true }))
    : allChunks;
}
