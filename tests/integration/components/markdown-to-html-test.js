import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';
import { initialize } from 'amber-ui/initializers/register-showdown-extensions';

module('Integration | Component | markdown-to-html', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    initialize();
  });

  async function renderMarkdown(context, markdown) {
    context.set('markdown', markdown);
    await render(
      hbs`<MarkdownToHtml @markdown={{this.markdown}} @extensions='youtubeEmbed bootstrapTable' />`
    );
  }

  test('it renders normal markdown', async function (assert) {
    await renderMarkdown(
      this,
      [
        '# Title',
        '',
        '* **bold** and ~~gone~~',
        '',
        '[link](https://example.com) ![img](/images/alphalogowhite-large.svg =100x80)',
        '',
        '| a | b |',
        '|:---|:---:|',
        '| 1 | 2 |',
        '',
        '```',
        'code',
        '```',
      ].join('\n')
    );

    assert.dom('h2').hasText('Title');
    assert.dom('li strong').hasText('bold');
    assert.dom('del').hasText('gone');
    assert
      .dom('a[href="https://example.com"]')
      .hasAttribute('rel', 'noopener noreferrer');
    assert
      .dom('img[src="/images/alphalogowhite-large.svg"]')
      .hasAttribute('width', '100');
    assert.dom('table.table').exists();
    assert.dom('th:nth-child(2)').hasAttribute('style', 'text-align:center;');
    assert.dom('pre code').hasText('code');
  });

  test('it keeps YouTube embeds', async function (assert) {
    await renderMarkdown(
      this,
      '$(https://www.youtube.com/watch?v=Sr0g_A00Vvo)'
    );

    assert
      .dom('.js-video iframe')
      .hasAttribute('src', 'https://www.youtube.com/embed/Sr0g_A00Vvo');
  });

  test('it strips XSS payloads from raw HTML in markdown', async function (assert) {
    window.xssTriggered = false;

    await renderMarkdown(
      this,
      [
        '<script>window.xssTriggered = true</script>',
        '<img src="x" onerror="window.xssTriggered = true">',
        '<svg onload="window.xssTriggered = true"></svg>',
        '<a href="javascript:window.xssTriggered = true">click</a>',
        '[md link](javascript:window.xssTriggered=true)',
        '<iframe src="https://evil.example"></iframe>',
        '<p style="position:fixed;inset:0">overlay</p>',
        '<form action="https://evil.example"><input name="password"></form>',
      ].join('\n\n')
    );

    assert.dom('script').doesNotExist();
    assert.dom('[onerror]').doesNotExist();
    assert.dom('[onload]').doesNotExist();
    assert.dom('iframe').doesNotExist();
    assert.dom('form').doesNotExist();
    assert.dom('input').doesNotExist();
    assert.dom('[style]').doesNotExist();
    assert.dom('a[href^="javascript"]').doesNotExist();
    assert.false(window.xssTriggered);

    delete window.xssTriggered;
  });
});
