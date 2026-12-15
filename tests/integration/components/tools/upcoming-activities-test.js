import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { find, render, waitUntil } from '@ember/test-helpers';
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

  test('it shows the query for the latest user when an older one finishes later', async function (assert) {
    const activity = (title) => ({
      data: [{ id: title, type: 'activities', attributes: { title } }],
    });
    const pending = {};
    const sizes = [];
    this.server.get('/activities', (schema, request) => {
      const size = request.queryParams['page[size]'];
      sizes.push(size);
      const name = size ? 'user' : 'guest';
      return new Promise((resolve) => {
        pending[name] = () => resolve(activity(name));
      });
    });

    const rendered = render(hbs`<Tools::UpcomingActivities />`);
    await waitUntil(() => pending.guest);

    this.owner.lookup('service:session').currentUser = {
      id: '1',
      hasPermission: () => false,
    };
    await waitUntil(() => pending.user);

    pending.user();
    await waitUntil(() => find('.activity-tool-title'));
    pending.guest();
    await rendered;

    assert.dom('.activity-tool-title').hasText('user');
    assert.deepEqual(sizes, [undefined, '5'], 'a logged in user gets 5');
  });
});
