const VALUES = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

// Parses a roman numeral like 'XLIII', or returns null if it is not one
export function parseRomanNumeral(numeral) {
  if (!/^[IVXLCDM]+$/.test(numeral)) {
    return null;
  }

  let total = 0;
  for (let i = 0; i < numeral.length; i++) {
    const value = VALUES[numeral[i]];
    const next = VALUES[numeral[i + 1]] ?? 0;
    total += value < next ? -value : value;
  }

  return total;
}

// The number of a name that starts with a roman ordinal, like 'XLIIIe bestuur'
export function leadingRomanOrdinal(name) {
  const match = /^([IVXLCDM]+)e\b/.exec(name ?? '');
  return match ? parseRomanNumeral(match[1]) : null;
}

// Sorts names like 'XLe bestuur' by their number instead of alphabetically.
// Names without a number (like 'SB') come first, in alphabetical order.
export function compareByRomanOrdinal(nameA, nameB) {
  const numberA = leadingRomanOrdinal(nameA);
  const numberB = leadingRomanOrdinal(nameB);

  if (numberA === null && numberB === null) {
    return (nameA ?? '').localeCompare(nameB ?? '');
  }
  if (numberA === null) {
    return -1;
  }
  if (numberB === null) {
    return 1;
  }
  return numberA - numberB;
}
