import { module, test } from 'qunit';
import {
  compareByRomanOrdinal,
  leadingRomanOrdinal,
  parseRomanNumeral,
} from 'amber-ui/utils/roman-numerals';

module('Unit | Utility | roman-numerals', function () {
  test('parseRomanNumeral', function (assert) {
    assert.strictEqual(parseRomanNumeral('XL'), 40);
    assert.strictEqual(parseRomanNumeral('XLIII'), 43);
    assert.strictEqual(parseRomanNumeral('XLIX'), 49);
    assert.strictEqual(parseRomanNumeral('SB'), null);
  });

  test('leadingRomanOrdinal', function (assert) {
    assert.strictEqual(leadingRomanOrdinal('XLIIIe bestuur'), 43);
    assert.strictEqual(leadingRomanOrdinal('SB 2023'), null);
    assert.strictEqual(leadingRomanOrdinal('Lichting 2020'), null);
  });

  test('compareByRomanOrdinal sorts boards by number, others first', function (assert) {
    const names = [
      'XLIIIe bestuur',
      'XLe bestuur',
      'Oud-besturen',
      'IXe bestuur',
      'SB',
      'Senaat',
      'XLIe bestuur',
    ];

    assert.deepEqual(names.toSorted(compareByRomanOrdinal), [
      'Senaat',
      'SB',
      'Oud-besturen',
      'IXe bestuur',
      'XLe bestuur',
      'XLIe bestuur',
      'XLIIIe bestuur',
    ]);
  });
});
