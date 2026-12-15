import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module('Integration | Component | tools/upcoming-activities', function (hooks) {
  setupRenderingTest(hooks);
  setupMirage(hooks);

  test('it renders the upcoming activities', async function (assert) {
    this.server.get('/activities', () => ({
      data: [{ id: '1', type: 'activities', attributes: { title: 'Borrel' } }],
    }));

    await render(hbs`<Tools::UpcomingActivities />`);

    assert.dom('.activity-tool-title').hasText('Borrel');
  });

  test('it renders a message without upcoming activities', async function (assert) {
    this.server.get('/activities', () => ({ data: [] }));

    await render(hbs`<Tools::UpcomingActivities />`);

    assert
      .dom('.list-group-item')
      .hasText('Er zijn helaas geen komende activiteiten');
  });
});
