import { module, test } from 'qunit';
import cssUrl from 'amber-ui/utils/css-url';

module('Unit | Utility | css-url', function () {
  test('it wraps a url in a quoted css url', function (assert) {
    assert.strictEqual(
      cssUrl('https://example.com/a.png'),
      'url("https://example.com/a.png")'
    );
  });

  test('it escapes characters that would close the string', function (assert) {
    assert.strictEqual(
      cssUrl('a.png"); background: red; x: ("'),
      'url("a.png\\22 ); background: red; x: (\\22 ")'
    );
    assert.strictEqual(cssUrl('a\\b\nc'), 'url("a\\5c b\\a c")');
  });
});
