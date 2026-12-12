import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module('Integration | Helper | sanitize-html', function (hooks) {
  setupRenderingTest(hooks);

  test('it renders safe HTML and strips unsafe HTML', async function (assert) {
    this.set(
      'html',
      '<b>bold</b><img src="x" onerror="alert(1)"><script>alert(1)</script>'
    );
    await render(hbs`<div id='out'>{{sanitize-html this.html}}</div>`);

    assert.dom('#out b').hasText('bold');
    assert.dom('#out img').doesNotHaveAttribute('onerror');
    assert.dom('#out script').doesNotExist();
  });
});
