import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module('Integration | Component | tools/closing-activities', function (hooks) {
  setupRenderingTest(hooks);
  setupMirage(hooks);

  test('it renders the closing activities', async function (assert) {
    this.server.get('/activities', () => ({
      data: [{ id: '1', type: 'activities', attributes: { title: 'Borrel' } }],
    }));

    await render(hbs`<Tools::ClosingActivities />`);

    assert.dom('.activity-tool-title').hasText('Borrel');
  });

  test('it hides the card without closing activities', async function (assert) {
    this.server.get('/activities', () => ({ data: [] }));

    await render(hbs`<Tools::ClosingActivities />`);

    assert.dom('.card').doesNotExist();
  });
});
