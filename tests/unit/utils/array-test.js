import { module, test } from 'qunit';
import {
  filterBy,
  findBy,
  firstObject,
  isAny,
  lastObject,
  mapBy,
  objectAt,
  rejectBy,
  sortBy,
  toArray,
} from 'amber-ui/utils/array';

module('Unit | Utility | array', function () {
  const items = [
    { id: '2', name: 'b', nested: { rank: 2 }, done: true },
    { id: '1', name: 'a', nested: { rank: 3 }, done: false },
    { id: '3', name: 'c', nested: { rank: 1 }, done: true },
  ];

  test('toArray handles arrays, async proxies and empty values', function (assert) {
    assert.deepEqual(toArray(null), []);
    assert.deepEqual(toArray(items), items);
    assert.notStrictEqual(toArray(items), items, 'returns a copy');
    assert.deepEqual(toArray({ content: items }), items);
  });

  test('firstObject, lastObject and objectAt', function (assert) {
    assert.strictEqual(firstObject(items).id, '2');
    assert.strictEqual(lastObject(items).id, '3');
    assert.strictEqual(objectAt(items, 1).id, '1');
    assert.strictEqual(firstObject([]), undefined);
  });

  test('findBy, filterBy, rejectBy, isAny and mapBy', function (assert) {
    assert.strictEqual(findBy(items, 'id', '1').name, 'a');
    assert.strictEqual(filterBy(items, 'done', true).length, 2);
    assert.strictEqual(filterBy(items, 'done').length, 2, 'truthy match');
    assert.strictEqual(rejectBy(items, 'done').length, 1);
    assert.true(isAny(items, 'name', 'c'));
    assert.false(isAny(items, 'name', 'z'));
    assert.deepEqual(mapBy(items, 'nested.rank'), [2, 3, 1]);
  });

  test('sortBy sorts ascending on multiple and nested keys', function (assert) {
    assert.deepEqual(mapBy(sortBy(items, 'name'), 'id'), ['1', '2', '3']);
    assert.deepEqual(mapBy(sortBy(items, 'nested.rank'), 'id'), [
      '3',
      '2',
      '1',
    ]);
    assert.deepEqual(mapBy(sortBy(items, 'done', 'name'), 'id'), [
      '1',
      '2',
      '3',
    ]);
    assert.deepEqual(
      mapBy(
        sortBy(
          [{ d: new Date(2020, 1, 1) }, { d: new Date(2019, 1, 1) }, {}],
          'd'
        ),
        'd.getFullYear'
      ).length,
      3
    );
    assert.strictEqual(items[0].id, '2', 'does not mutate the input');
  });
});
