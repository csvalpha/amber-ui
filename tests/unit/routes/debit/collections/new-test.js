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
    this.server.get('/debit/transactions', (schema, request) => {
      params = request.queryParams;
      return {
        data: [
          {
            id: '11',
            type: 'transactions',
            attributes: { amount: '-50.0', description: 'Doorgeschoven' },
          },
        ],
      };
    });
    const route = this.owner.lookup('route:debit/collections/new');

    await route.afterModel({}, {});

    assert.deepEqual(
      route.outstanding.map((transaction) => transaction.id),
      ['11']
    );
    assert.strictEqual(params['filter[carry_over_outstanding]'], 'true');
    assert.strictEqual(params.include, 'user');
  });

  test('afterModel leaves outstanding empty when it can not be loaded', async function (assert) {
    setupSession(this.owner);
    this.server.get('/debit/transactions', () => new Response(500));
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
