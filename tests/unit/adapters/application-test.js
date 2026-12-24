import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { authenticateSession } from 'ember-simple-auth/test-support';
import { Response } from 'miragejs';

module('Unit | Adapter | application', function (hooks) {
  setupTest(hooks);
  setupMirage(hooks);

  hooks.beforeEach(async function () {
    await authenticateSession({ access_token: 'expired' }); // eslint-disable-line camelcase
    this.session = this.owner.lookup('service:session');
    this.session.ensureValidAccessToken = async () => {};
    this.server.create('user', { id: 1 });
  });

  function refuseExpiredToken(server, steps) {
    server.get('/users/:id', (schema, request) => {
      steps.push(request.requestHeaders.Authorization);
      if (request.requestHeaders.Authorization === 'Bearer expired') {
        return new Response(401, { 'Content-Type': 'text/html' }, '');
      }
      return schema.users.find(request.params.id);
    });
  }

  test('a 401 refreshes the access token and repeats the request', async function (assert) {
    const requests = [];
    refuseExpiredToken(this.server, requests);
    this.session.refreshAccessToken = async () => {
      this.session.data.authenticated.access_token = 'fresh'; // eslint-disable-line camelcase
    };

    const user = await this.owner.lookup('service:store').findRecord('user', 1);

    assert.strictEqual(user.id, '1');
    assert.deepEqual(requests, ['Bearer expired', 'Bearer fresh']);
  });

  test('a 401 logs out when the access token can not be refreshed', async function (assert) {
    const requests = [];
    refuseExpiredToken(this.server, requests);
    this.session.refreshAccessToken = async () => {
      throw Object.assign(new Error('invalid_grant'), { isTerminal: true });
    };
    this.session.invalidate = async () => assert.step('invalidate');

    await assert.rejects(
      this.owner.lookup('service:store').findRecord('user', 1)
    );

    assert.verifySteps(['invalidate']);
    assert.deepEqual(requests, ['Bearer expired']);
  });

  test('a 401 keeps the session when refreshing fails for another reason', async function (assert) {
    const requests = [];
    refuseExpiredToken(this.server, requests);
    this.session.refreshAccessToken = async () => {
      throw Object.assign(new Error('offline'), { isTerminal: false });
    };
    this.session.invalidate = async () => assert.step('invalidate');

    await assert.rejects(
      this.owner.lookup('service:store').findRecord('user', 1)
    );

    assert.verifySteps([]);
    assert.deepEqual(requests, ['Bearer expired']);
  });
});
