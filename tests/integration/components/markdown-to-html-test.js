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

  test('it renders a YouTube embed', async function (assert) {
    this.set(
      'markdown',
      'Intro\n$(https://www.youtube.com/watch?v=Sr0g_A00Vvo)\nOutro'
    );
    await render(
      hbs`<MarkdownToHtml @markdown={{this.markdown}} @extensions='youtubeEmbed bootstrapTable' />`
    );

    assert
      .dom('.js-video iframe')
      .hasAttribute('src', 'https://www.youtube.com/embed/Sr0g_A00Vvo');
    assert.dom(this.element).doesNotIncludeText('$(');
  });

  test('it keeps text on the same line as a YouTube embed', async function (assert) {
    this.set(
      'markdown',
      'Intro $(https://www.youtube.com/watch?v=Sr0g_A00Vvo) outro'
    );
    await render(
      hbs`<MarkdownToHtml @markdown={{this.markdown}} @extensions='youtubeEmbed bootstrapTable' />`
    );

    assert
      .dom('.js-video iframe')
      .hasAttribute('src', 'https://www.youtube.com/embed/Sr0g_A00Vvo');
    assert.dom(this.element).includesText('Intro');
    assert.dom(this.element).includesText('outro');
  });

  test('it renders a Nextcloud iframe written as HTML', async function (assert) {
    this.set(
      'markdown',
      'Intro\n\n<iframe src="https://nextcloud.csvalpha.nl/index.php/s/abc" width="100%" height="500"></iframe>\n\nOutro'
    );
    await render(
      hbs`<MarkdownToHtml @markdown={{this.markdown}} @extensions='youtubeEmbed bootstrapTable' />`
    );

    assert
      .dom('iframe')
      .hasAttribute('src', 'https://nextcloud.csvalpha.nl/index.php/s/abc');
  });
});
