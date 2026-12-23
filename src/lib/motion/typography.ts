/**
 * Locale-aware word segmentation via `Intl.Segmenter` with safe regex fallback.
 * Filters purely whitespace tokens while preserving punctuation and natural order.
 */
export function segmentWords(text: string, locale = "en"): string[] {
  if (!text) return [];

  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    type SegmentPart = { segment: string };
    type SegmenterCtor = new (
      loc: string,
      opts: { granularity: "word" },
    ) => { segment: (input: string) => Iterable<SegmentPart> };

    const Segmenter = (Intl as typeof Intl & { Segmenter: SegmenterCtor })
      .Segmenter;
    const segmenter = new Segmenter(locale, { granularity: "word" });
    const raw = Array.from(segmenter.segment(text), (part) => part.segment);

    // Attach trailing punctuation directly to its preceding word so line wraps
    // never strand periods or commas on the next line.
    const merged: string[] = [];
    for (const token of raw) {
      if (token.trim().length === 0) continue;
      if (/^[.,!?;:)\]}"’”»—–-]+$/.test(token) && merged.length > 0) {
        merged[merged.length - 1] += token;
      } else {
        merged.push(token);
      }
    }
    return merged;
  }

  return text.split(/\s+/).filter(Boolean);
}
