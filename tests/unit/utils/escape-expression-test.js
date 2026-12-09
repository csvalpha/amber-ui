import { module, test } from 'qunit';
import { htmlSafe } from '@ember/template';
import escapeExpression from 'amber-ui/utils/escape-expression';

module('Unit | Utility | escape-expression', function () {
  test('it escapes HTML characters', function (assert) {
    assert.strictEqual(
      escapeExpression(`<a href="x" title='y'>&\`=</a>`),
      '&lt;a href&#x3D;&quot;x&quot; title&#x3D;&#x27;y&#x27;&gt;&amp;&#x60;&#x3D;&lt;/a&gt;'
    );
  });

  test('it returns an empty string for null and undefined', function (assert) {
    assert.strictEqual(escapeExpression(null), '');
    assert.strictEqual(escapeExpression(undefined), '');
  });

  test('it converts other values to strings', function (assert) {
    assert.strictEqual(escapeExpression(42), '42');
  });

  test('it does not escape safe strings', function (assert) {
    assert.strictEqual(escapeExpression(htmlSafe('<b>x</b>')), '<b>x</b>');
  });
});
