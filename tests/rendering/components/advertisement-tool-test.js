import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import hbs from 'htmlbars-inline-precompile';

module('Integration | Component | advertisement tool', function (hooks) {
  setupRenderingTest(hooks);

  test('should render all ads', async function (assert) {
    assert.expect(1);

    await render(hbs`{{advertisement-tool}}`);

    assert.strictEqual(
      this.element.querySelectorAll('.advertisement-item').length,
      18 // Number of advertisements times two
    );
  });

  test('image paths are root-relative so they load on nested URLs', async function (assert) {
    await render(hbs`{{advertisement-tool}}`);

    const sources = [...this.element.querySelectorAll('img')].map((img) =>
      img.getAttribute('src')
    );

    assert.true(sources.length > 0);
    assert.true(sources.every((src) => src.startsWith('/advertisements/')));
  });
});
