import { module, test } from 'qunit';
import { setupApplicationTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { Response } from 'miragejs';
import { authenticateSession } from 'ember-simple-auth/test-support';
import { visit } from '@ember/test-helpers';

module('Acceptance | new collection', function (hooks) {
  setupApplicationTest(hooks);
  setupMirage(hooks);

  hooks.beforeEach(async function () {
    this.server.create('user', { id: 1 });
    await authenticateSession({ access_token: 'token' }); // eslint-disable-line camelcase
    this.owner.lookup('service:session').hasPermission = () => true;
    this.outstanding = () => ({ data: [] });
    this.server.get('/users', (schema, request) =>
      request.queryParams['filter[outstanding]']
        ? this.outstanding()
        : schema.users.find([1])
    );
  });

  hooks.afterEach(async function () {
    // Leave the page while the store still exists: the route rolls back the new collection
    await visit('/articles');
  });

  test('it warns when the outstanding amounts can not be loaded', async function (assert) {
    this.outstanding = () => new Response(500);

    await visit('/debit/collections/new');

    assert.dom('.alert-warning').includesText('konden niet worden geladen');
    assert.dom('form').exists();
  });

  test('it shows no warning when no one owes anything', async function (assert) {
    await visit('/debit/collections/new');

    assert.dom('form').exists();
    assert.dom('.alert-warning').doesNotExist();
  });
});
