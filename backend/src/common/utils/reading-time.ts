const WORDS_PER_MINUTE = 200;

/** Reading time in whole minutes (minimum 1) from rich-text HTML content. */
export function calculateReadingTimeMinutes(html: string): number {
  const plainText = html.replace(/<[^>]*>/g, ' ');
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
}
