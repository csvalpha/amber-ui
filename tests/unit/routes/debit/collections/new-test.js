/* eslint-disable camelcase -- the session and API payloads use snake_case keys */
import { Response } from 'miragejs';
import Service from '@ember/service';
import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';

function setupSession(owner) {
  owner.register(
    'service:session',
    class extends Service {
      isAuthenticated = true;
      data = { authenticated: { access_token: 'token' } };
      currentUser = { id: '7' };
      hasPermission() {
        return true;
      }
    }
  );
}

module('Unit | Route | debit/collections/new', function (hooks) {
  setupTest(hooks);
  setupMirage(hooks);

  test('it exists', function (assert) {
    const route = this.owner.lookup('route:debit/collections/new');
    assert.ok(route);
  });

  test('afterModel loads what members still owe from a previous collection', async function (assert) {
    setupSession(this.owner);
    let params = null;
    this.server.get('/users', (schema, request) => {
      params = request.queryParams;
      return {
        data: [
          {
            id: '11',
            type: 'users',
            attributes: { outstanding_amount: '50.0' },
          },
        ],
      };
    });
    const route = this.owner.lookup('route:debit/collections/new');

    await route.afterModel({}, {});

    assert.deepEqual(
      route.outstanding.map((user) => [user.id, user.outstandingAmount]),
      [['11', 50]]
    );
    assert.strictEqual(params['filter[outstanding]'], 'true');
  });

  test('afterModel leaves outstanding empty when it can not be loaded', async function (assert) {
    setupSession(this.owner);
    this.server.get('/users', () => new Response(500));
    const route = this.owner.lookup('route:debit/collections/new');

    await route.afterModel({}, {});

    assert.strictEqual(route.outstanding, null);
  });

  test('setupController passes outstanding to the controller', function (assert) {
    setupSession(this.owner);
    const route = this.owner.lookup('route:debit/collections/new');
    const controller = this.owner.lookup('controller:debit/collections/new');
    route.outstanding = ['line'];

    route.setupController(controller, {});

    assert.deepEqual(controller.outstanding, ['line']);
  });
});
