import { compare } from 'amber-ui/utils/compare';
import { module, test } from 'qunit';

module('Unit | Utility | compare', function () {
  test('it sorts numbers and dates by value', function (assert) {
    assert.deepEqual([10, 9, 1].toSorted(compare), [1, 9, 10]);

    const older = new Date('2026-01-01');
    const newer = new Date('2026-02-01');
    assert.deepEqual([newer, older].toSorted(compare), [older, newer]);
    assert.strictEqual(compare(older, new Date(older)), 0);
  });

  test('it sorts strings by locale', function (assert) {
    assert.deepEqual(['b', 'É', 'a', 'f'].toSorted(compare), [
      'a',
      'b',
      'É',
      'f',
    ]);
  });

  test('it sorts false before true', function (assert) {
    assert.deepEqual([true, false].toSorted(compare), [false, true]);
  });

  test('it sorts missing values first', function (assert) {
    assert.deepEqual([1, null, 0].toSorted(compare), [null, 0, 1]);
    assert.strictEqual(compare(undefined, 'a'), -1);
    assert.strictEqual(compare('a', null), 1);
    assert.strictEqual(compare(null, undefined), 0);
  });
});
