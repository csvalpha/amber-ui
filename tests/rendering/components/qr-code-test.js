import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render, settled } from '@ember/test-helpers';
import hbs from 'htmlbars-inline-precompile';
import { create } from 'qrcode';

function expectedPath(text) {
  const { modules } = create(text);
  let d = '';
  for (let y = 0; y < modules.size; y++) {
    for (let x = 0; x < modules.size; x++) {
      if (modules.get(y, x)) {
        d += `M${x} ${y}h1v1h-1z`;
      }
    }
  }
  return { d, size: modules.size };
}

module('Rendering | Component | qr-code', function (hooks) {
  setupRenderingTest(hooks);

  test('it renders @text as an SVG QR code of @size', async function (assert) {
    this.text = 'otpauth://totp/Amber?secret=ABC';
    await render(hbs`<QrCode @text={{this.text}} @size={{240}} />`);

    const first = expectedPath(this.text);
    assert.dom('svg').hasAttribute('width', '240');
    assert
      .dom('svg')
      .hasAttribute('viewBox', `0 0 ${first.size} ${first.size}`);
    assert.dom('svg path').hasAttribute('d', first.d);

    this.set('text', 'otpauth://totp/Amber?secret=XYZ');
    await settled();

    const second = expectedPath(this.text);
    assert.notStrictEqual(second.d, first.d);
    assert.dom('svg path').hasAttribute('d', second.d);
  });

  test('it fills its container without @size', async function (assert) {
    await render(hbs`<QrCode @text='hello' />`);

    assert.dom('svg').hasAttribute('width', '100%');
    assert.dom('svg').hasAttribute('height', '100%');
  });
});
