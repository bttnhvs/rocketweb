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
