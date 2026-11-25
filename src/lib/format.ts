const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** Parse a `YYYY-MM-DD` date as UTC so the rendered day never shifts with the build machine's timezone. */
function parts(isoDate: string): { y: number; m: number; d: number } {
  const date = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
  return { y: date.getUTCFullYear(), m: date.getUTCMonth(), d: date.getUTCDate() };
}

export function formatShortDate(isoDate: string): string {
  const { y, m, d } = parts(isoDate);
  return `${SHORT[m]} ${d}, ${y}`;
}

export function formatLongDate(isoDate: string): string {
  const { y, m, d } = parts(isoDate);
  return `${LONG[m]} ${d}, ${y}`;
}

const UPPER = new Set(['ai', 'ml', 'ci', 'cd', 'qa', 'api']);

export function tagLabel(tag: string): string {
  return tag
    .split('-')
    .map((w) => (UPPER.has(w.toLowerCase()) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}
