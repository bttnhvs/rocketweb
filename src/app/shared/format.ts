/**
 * Formats 14900 → "14 900 Ft" and 8900 → "8 900 Ft".
 * Not Intl.NumberFormat('hu-HU'): it leaves 4-digit numbers ungrouped ("8900"),
 * and its `useGrouping: 'always'` fix needs a newer TS lib than our ES2022.
 * The regex puts a non-breaking space ( ) before every group of 3 digits,
 * so "8 900 Ft" never breaks across two lines.
 */
export function formatHuf(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' Ft';
}

/** "2026-12-20" → "2026. december 20." (no Angular locale data needed). */
export function formatHuDate(iso: string): string {
  return new Intl.DateTimeFormat('hu-HU', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(iso));
}

/** "20 December 2026" – long English date for the /en pages. */
export function formatEnDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(iso));
}
