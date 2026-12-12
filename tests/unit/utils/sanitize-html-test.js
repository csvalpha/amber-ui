import { module, test } from 'qunit';
import sanitizeHtml from 'amber-ui/utils/sanitize-html';

module('Unit | Utility | sanitize-html', function () {
  test('it returns an empty string for null and undefined', function (assert) {
    assert.strictEqual(sanitizeHtml(null), '');
    assert.strictEqual(sanitizeHtml(undefined), '');
  });

  test('it strips script tags', function (assert) {
    assert.strictEqual(
      sanitizeHtml('<p>hi</p><script>alert(1)</script>'),
      '<p>hi</p>'
    );
  });

  test('it strips event handlers', function (assert) {
    assert.strictEqual(
      sanitizeHtml('<img src="x" onerror="alert(1)">'),
      '<img src="x">'
    );
    assert.strictEqual(
      sanitizeHtml('<svg><g onload="alert(1)"></g></svg>'),
      '<svg><g></g></svg>'
    );
  });

  test('it strips javascript: urls', function (assert) {
    assert.strictEqual(
      sanitizeHtml('<a href="javascript:alert(1)">x</a>'),
      '<a>x</a>'
    );
    assert.strictEqual(
      sanitizeHtml('<a href="JaVaScRiPt&colon;alert(1)">x</a>'),
      '<a>x</a>'
    );
  });

  test('it strips style tags and style attributes', function (assert) {
    assert.strictEqual(
      sanitizeHtml(
        '<style>body{display:none}</style><p style="color:red">x</p>'
      ),
      '<p>x</p>'
    );
  });

  test('it keeps text-align styles from markdown tables', function (assert) {
    assert.strictEqual(
      sanitizeHtml(
        '<table><tr><th style="text-align:center;">x</th></tr></table>'
      ),
      '<table><tbody><tr><th style="text-align:center;">x</th></tr></tbody></table>'
    );
    assert.strictEqual(
      sanitizeHtml(
        '<table><tr><th style="text-align:center; color: red">x</th></tr></table>'
      ),
      '<table><tbody><tr><th>x</th></tr></tbody></table>'
    );
  });

  test('it strips forms and other dangerous tags', function (assert) {
    assert.strictEqual(
      sanitizeHtml(
        '<form action="https://evil.example"><input name="password"><button>Go</button></form>'
      ),
      'Go'
    );
    assert.strictEqual(
      sanitizeHtml('<object data="x"></object><embed src="x">'),
      ''
    );
  });

  test('it strips iframes that are not YouTube embeds', function (assert) {
    assert.strictEqual(
      sanitizeHtml('<iframe src="https://evil.example"></iframe>'),
      ''
    );
    assert.strictEqual(
      sanitizeHtml('<iframe src="javascript:alert(1)"></iframe>'),
      ''
    );
    assert.strictEqual(
      sanitizeHtml('<iframe srcdoc="<script>alert(1)</script>"></iframe>'),
      ''
    );
    assert.strictEqual(
      sanitizeHtml(
        '<iframe src="https://www.youtube.com.evil.example/embed/abc"></iframe>'
      ),
      ''
    );
  });

  test('it keeps YouTube embeds', function (assert) {
    const embed =
      '<iframe src="https://www.youtube.com/embed/Sr0g_A00Vvo" frameborder="0" allowfullscreen=""></iframe>';
    assert.strictEqual(sanitizeHtml(embed), embed);
  });

  test('it adds rel=noopener to external links', function (assert) {
    assert.strictEqual(
      sanitizeHtml('<a href="https://example.com">x</a>'),
      '<a href="https://example.com" rel="noopener noreferrer">x</a>'
    );
    assert.strictEqual(
      sanitizeHtml('<a href="/activities/1">x</a>'),
      '<a href="/activities/1">x</a>'
    );
    assert.strictEqual(
      sanitizeHtml('<a href="/activities/1" target="_blank">x</a>'),
      '<a href="/activities/1" target="_blank" rel="noopener noreferrer">x</a>'
    );
  });

  test('it leaves links with an unparsable href alone', function (assert) {
    assert.strictEqual(
      sanitizeHtml('<a href="http://[invalid">x</a>'),
      '<a href="http://[invalid">x</a>'
    );
  });

  test('it drops target values other than _blank', function (assert) {
    assert.strictEqual(
      sanitizeHtml('<a href="/a" target="_top">x</a>'),
      '<a href="/a">x</a>'
    );
  });

  test('it keeps normal markup', function (assert) {
    const html =
      '<h2 id="introduction">Title</h2><ul><li><strong>a</strong></li></ul><p><a href="mailto:a@b.nl">mail</a> <img src="https://example.com/a.png" alt="a" width="100" height="80"></p><pre><code class="js language-js">x</code></pre>';
    assert.strictEqual(sanitizeHtml(html), html);
  });
});
