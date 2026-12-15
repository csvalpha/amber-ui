import { lowercase } from 'amber-ui/helpers/lowercase';
import { module, test } from 'qunit';

module('Unit | Helper | lowercase', function () {
  test('it converts the given value to lowercase', function (assert) {
    assert.strictEqual(lowercase(['Test']), 'test');
    assert.strictEqual(lowercase(['Test Test']), 'test test');
    assert.strictEqual(lowercase(['123']), '123');
    assert.strictEqual(lowercase(['Opent over 3 dagen']), 'opent over 3 dagen');
  });
});
