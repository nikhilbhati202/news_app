/** Per SRS §11.1: strip special characters, lowercase, collapse whitespace. */
export function sanitizeTagName(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Sanitizes a list of tag names and removes duplicates, dropping empties. */
export function sanitizeTagNames(raw: string[]): string[] {
  const seen = new Set<string>();
  for (const value of raw) {
    const cleaned = sanitizeTagName(value);
    if (cleaned) {
      seen.add(cleaned);
    }
  }
  return Array.from(seen);
}
