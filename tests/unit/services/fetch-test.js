import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { settled } from '@ember/test-helpers';
import Service from '@ember/service';

module('Unit | Service | fetch', function (hooks) {
  setupTest(hooks);
  setupMirage(hooks);

  hooks.beforeEach(function () {
    this.owner.register(
      'service:session',
      class extends Service {
        // eslint-disable-next-line camelcase
        data = { authenticated: { access_token: 'token' } };
      }
    );
    this.fetch = this.owner.lookup('service:fetch');
  });

  test('fetch prefixes the API host and sends the access token', async function (assert) {
    this.server.get('/users/1', (schema, request) => {
      assert.strictEqual(request.requestHeaders.Authorization, 'Bearer token');
      return { data: { id: '1', type: 'users', attributes: {} } };
    });

    const response = await this.fetch.fetch('/users/1');

    assert.true(response.ok);
    assert.strictEqual((await response.json()).data.id, '1');
  });

  test('post and patch send JSON:API bodies', async function (assert) {
    const requests = [];
    const handler = (schema, request) => {
      requests.push(request);
      return {};
    };
    this.server.post('/users/1/activate', handler);
    this.server.patch('/users/1', handler);

    await this.fetch.post('/users/1/activate', { body: { a: 1 } });
    await this.fetch.patch('/users/1', { body: { b: 2 } });

    assert.deepEqual(
      requests.map(({ method }) => method),
      ['POST', 'PATCH']
    );
    assert.deepEqual(JSON.parse(requests[0].requestBody), { a: 1 });
    assert.deepEqual(JSON.parse(requests[1].requestBody), { b: 2 });
    assert.strictEqual(
      requests[0].requestHeaders['Content-Type'],
      'application/vnd.api+json'
    );
  });

  test('settled waits for the request', async function (assert) {
    this.server.get('/users/1', () => ({}), { timing: 50 });

    let done = false;
    this.fetch.fetch('/users/1').then(() => (done = true));
    await settled();

    assert.true(done);
  });

  test('it sends no token when there is none', async function (assert) {
    this.owner.lookup('service:session').data = { authenticated: {} };
    this.server.get('/users/1', (schema, request) => {
      assert.strictEqual(request.requestHeaders.Authorization, undefined);
      return {};
    });

    await this.fetch.fetch('/users/1');
  });
});
