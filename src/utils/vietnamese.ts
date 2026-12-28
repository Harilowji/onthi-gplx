/**
 * Diacritic-insensitive Vietnamese text normalization for fast client-side search.
 * Handles đ/Đ, NFD combining marks, and collapses whitespace cleanly.
 */
export function normalizeVietnamese(input: string): string {
  return input
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchesVietnameseQuery(haystack: string, rawQuery: string): boolean {
  const q = normalizeVietnamese(rawQuery);
  if (!q) return true;
  const normalizedHaystack = normalizeVietnamese(haystack);
  const tokens = q.split(' ').filter(Boolean);
  return tokens.every((tok) => normalizedHaystack.includes(tok));
}
