// Compare function for sorting: missing values come first, strings are compared
// by locale and everything else (numbers, booleans, dates) by value.
export function compare(a, b) {
  if (a == null || b == null) {
    return Number(a != null) - Number(b != null);
  }
  if (typeof a === 'string' && typeof b === 'string') {
    return a.localeCompare(b);
  }
  return Number(a > b) - Number(a < b);
}
