import { module, test } from 'qunit';
import { setupApplicationTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { authenticateSession } from 'ember-simple-auth/test-support';
import { visit } from '@ember/test-helpers';

module('Acceptance | groups', function (hooks) {
  setupApplicationTest(hooks);
  setupMirage(hooks);

  hooks.beforeEach(async function () {
    this.groupsRequests = [];
    this.server.get('/groups', (schema, request) => {
      this.groupsRequests.push(request);
      return schema.groups.all();
    });
    this.server.create('user', { id: 1 });
    await authenticateSession({ access_token: 'token' }); // eslint-disable-line camelcase
    this.owner.lookup('service:session').hasPermission = (name) =>
      name.startsWith('group.');
  });

  test('kind, administrative, inactive and sort come from the URL', async function (assert) {
    await visit(
      '/groups?kind=commissie&administrative=true&inactive=true&sort=-name'
    );

    const controller = this.owner.lookup('controller:groups/index');
    assert.strictEqual(controller.selectedGroupKind, 'commissie');
    assert.true(controller.showAdministrative);
    assert.true(controller.showInactive);
    assert.strictEqual(controller.sort, '-name');

    const { queryParams } = this.groupsRequests.at(-1);
    assert.strictEqual(queryParams['filter[kind]'], 'commissie');
    assert.strictEqual(queryParams.sort, '-name');
    assert.notOk('filter[administrative]' in queryParams);
    assert.notOk('filter[active]' in queryParams);
  });

  test('without the flags, administrative and inactive groups are filtered out', async function (assert) {
    await visit('/groups?kind=commissie');

    const { queryParams } = this.groupsRequests.at(-1);
    assert.strictEqual(queryParams['filter[administrative]'], 'false');
    assert.strictEqual(queryParams['filter[active]'], 'true');
  });

  test('search overrides the kind, and clearing it restores the kind', async function (assert) {
    await visit('/groups?kind=commissie&search=alpha');

    const controller = this.owner.lookup('controller:groups/index');
    assert.strictEqual(controller.search, 'alpha');
    assert.strictEqual(controller.selectedGroupKind, 'zoekresultaten');
    assert.strictEqual(
      this.groupsRequests.at(-1).queryParams['filter[search]'],
      'alpha'
    );

    await visit('/groups?kind=commissie');

    assert.strictEqual(controller.selectedGroupKind, 'commissie');
    assert.strictEqual(
      this.groupsRequests.at(-1).queryParams['filter[kind]'],
      'commissie'
    );
  });
});
