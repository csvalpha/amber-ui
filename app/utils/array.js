import { get } from '@ember/object';

// Replacements for the native array prototype extensions of Ember
// (firstObject, sortBy, findBy, ...), which no longer exist in Ember 6.

// Returns a plain array for arrays, ember-data arrays and async has-many proxies.
export function toArray(collection) {
  if (!collection) {
    return [];
  }
  if (Array.isArray(collection)) {
    return Array.from(collection);
  }
  if (collection.content) {
    return Array.from(collection.content);
  }
  return Array.from(collection);
}

export function firstObject(collection) {
  return toArray(collection)[0];
}

export function lastObject(collection) {
  const array = toArray(collection);
  return array[array.length - 1];
}

export function objectAt(collection, index) {
  return toArray(collection)[index];
}

function matches(key, value) {
  // Without a value, an item matches when the property is truthy
  return (item) =>
    value === undefined ? Boolean(get(item, key)) : get(item, key) === value;
}

export function findBy(collection, key, value) {
  return toArray(collection).find(matches(key, value));
}

export function filterBy(collection, key, value) {
  return toArray(collection).filter(matches(key, value));
}

export function rejectBy(collection, key, value) {
  const match = matches(key, value);
  return toArray(collection).filter((item) => !match(item));
}

export function mapBy(collection, key) {
  return toArray(collection).map((item) => get(item, key));
}

export function isAny(collection, key, value) {
  return toArray(collection).some(matches(key, value));
}

function compare(a, b) {
  if (a === b) {
    return 0;
  }
  if (a === undefined || a === null) {
    return -1;
  }
  if (b === undefined || b === null) {
    return 1;
  }
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() - b.getTime();
  }
  return a < b ? -1 : 1;
}

// Stable sort by one or more property paths, ascending
export function sortBy(collection, ...keys) {
  return toArray(collection).sort((a, b) => {
    for (const key of keys) {
      const result = compare(get(a, key), get(b, key));
      if (result !== 0) {
        return result;
      }
    }
    return 0;
  });
}
