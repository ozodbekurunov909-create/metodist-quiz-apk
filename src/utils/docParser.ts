function decodeXmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCodePoint(Number.parseInt(code, 10)),
    )
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    );
}

/**
 * Extracts readable paragraphs from WordprocessingML (word/document.xml),
 * honoring explicit page breaks as [Sahifa N] markers.
 */
export function extractTextFromDocxXml(xml: string): {
  text: string;
  pageCount: number;
} {
  const paragraphs = xml.split(/<\/w:p>/i);
  const lines: string[] = [];
  let currentPage = 1;
  let emittedPageMarker = false;

  for (const para of paragraphs) {
    const hasPageBreak =
      /<w:br[^>]*w:type="page"/i.test(para) ||
      /<w:lastRenderedPageBreak\b/i.test(para);

    const textMatches = Array.from(para.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/gi));
    const paraText = decodeXmlEntities(textMatches.map((m) => m[1]).join(''))
      .replace(/\s+/g, ' ')
      .trim();

    if (hasPageBreak && emittedPageMarker) {
      currentPage += 1;
      lines.push(`\n[Sahifa ${currentPage}]`);
    }

    if (paraText.length > 0) {
      if (!emittedPageMarker) {
        lines.push(`[Sahifa ${currentPage}]`);
        emittedPageMarker = true;
      }
      lines.push(paraText);
    }
  }

  return {
    text: lines.join('\n').trim(),
    pageCount: emittedPageMarker ? currentPage : 0,
  };
}

/**
 * Extracts ordered text lines from a single PowerPoint slide XML (ppt/slides/slideN.xml).
 */
export function extractTextFromSlideXml(xml: string): string {
  const paragraphs = xml.split(/<\/a:p>/i);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const textMatches = Array.from(para.matchAll(/<a:t(?:\s[^>]*)?>([\s\S]*?)<\/a:t>/gi));
    const line = decodeXmlEntities(textMatches.map((m) => m[1]).join(''))
      .replace(/\s+/g, ' ')
      .trim();
    if (line.length > 0) {
      lines.push(line);
    }
  }

  return lines.join('\n');
}

/**
 * Extracts slide number from paths like "ppt/slides/slide12.xml".
 */
export function parseSlideNumber(entryPath: string): number {
  const match = entryPath.match(/slide(\d+)\.xml$/i);
  return match ? Number.parseInt(match[1], 10) : 0;
}

/**
 * Counts words and estimated reading/page metrics for raw study text.
 */
export function analyzeSourceText(text: string): {
  chars: number;
  words: number;
  detectedMarkers: number;
} {
  const trimmed = text.trim();
  if (!trimmed) {
    return { chars: 0, words: 0, detectedMarkers: 0 };
  }
  const words = trimmed.split(/\s+/).filter(Boolean).length;
  const markerMatches = trimmed.match(
    /\[(sahifa|slayd|page|slide|саҳифа|слайд|страница)\s+\d+\]/gi,
  );
  return {
    chars: trimmed.length,
    words,
    detectedMarkers: markerMatches ? markerMatches.length : 0,
  };
}
