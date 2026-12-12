import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import hbs from 'htmlbars-inline-precompile';

module('Rendering | Component | qr-code', function (hooks) {
  setupRenderingTest(hooks);

  test('it renders the text as an SVG QR code', async function (assert) {
    await render(
      hbs`<QrCode @text='otpauth://totp/Amber?secret=ABC' @size={{240}} />`
    );

    assert.dom('svg').hasAttribute('width', '240');
    assert.dom('svg').hasAttribute('viewBox', /^0 0 (\d+) \1$/);
    assert.dom('svg path').hasAttribute('d', /^M\d+ \d+h1v1h-1z/);
  });
});
