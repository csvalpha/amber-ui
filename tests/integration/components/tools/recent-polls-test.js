import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module('Integration | Component | tools/recent-polls', function (hooks) {
  setupRenderingTest(hooks);
  setupMirage(hooks);

  test('it renders the recent polls', async function (assert) {
    this.server.get('/polls', () => ({
      data: [{ id: '1', type: 'polls', attributes: {} }],
    }));

    await render(hbs`<Tools::RecentPolls />`);

    assert.dom('a[href="/polls/1"]').exists();
    assert.dom('.card').doesNotIncludeText('geen recente polls');
  });

  test('it renders a message without polls', async function (assert) {
    this.server.get('/polls', () => ({ data: [] }));

    await render(hbs`<Tools::RecentPolls />`);

    assert
      .dom('.list-group-item')
      .hasText('Er zijn helaas geen recente polls!');
  });
});
