import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module('Integration | Component | footer-nav', function (hooks) {
  setupRenderingTest(hooks);

  test('the footer tables keep the footer background', async function (assert) {
    this.owner.lookup('service:intl').setLocale('nl');
    await render(hbs`<FooterNav />`);

    const cell = this.element.querySelector('.footer .table td');
    assert.strictEqual(
      getComputedStyle(cell).backgroundColor,
      'rgba(0, 0, 0, 0)',
      'Bootstrap 5.3 would give the cells the white body background'
    );
  });
});
