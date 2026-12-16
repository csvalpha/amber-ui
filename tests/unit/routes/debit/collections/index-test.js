/* eslint-disable camelcase -- the API payloads use snake_case keys */
import { Response } from 'miragejs';
import Service from '@ember/service';
import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';

function setupSession(owner, currentUser = { id: '7' }) {
  owner.register(
    'service:session',
    class extends Service {
      isAuthenticated = true;
      data = { authenticated: { access_token: 'token' } };
      currentUser = currentUser;
      hasPermission() {
        return true;
      }
    }
  );
}

function collection(id, { finalized = false } = {}) {
  return {
    id,
    type: 'collections',
    attributes: {
      name: `Incasso ${id}`,
      date: '2026-12-20',
      finalized_at: finalized ? '2026-12-01T10:00:00Z' : null,
    },
  };
}

module('Unit | Route | debit/collections/index', function (hooks) {
  setupTest(hooks);
  setupMirage(hooks);

  hooks.beforeEach(function () {
    this.requests = {};
    this.server.get('/debit/collections', (schema, request) => {
      const key = request.queryParams.sort === '-date' ? 'latest' : 'page';
      this.requests[key] = request.queryParams;
      return {
        data: [collection('2'), collection('1', { finalized: true })],
        meta: { page_count: 1 },
      };
    });
    this.server.get('/debit/transactions', (schema, request) => {
      if (request.queryParams['filter[carry_over_outstanding]']) {
        this.requests.outstanding = request.queryParams;
        return {
          data: [
            {
              id: '11',
              type: 'transactions',
              attributes: { amount: '-50.0', description: 'Doorgeschoven' },
            },
          ],
        };
      }
      this.requests.transactions = request.queryParams;
      return {
        data: [
          {
            id: '10',
            type: 'transactions',
            attributes: { amount: '25.0', description: 'Bier' },
            relationships: {
              collection: { data: { id: '1', type: 'collections' } },
            },
          },
        ],
      };
    });
    this.server.get('/declarations', (schema, request) => {
      this.requests.declarations = request.queryParams;
      return {
        data: [
          {
            id: '3',
            type: 'declarations',
            attributes: { amount: '12.5', status: 'approved' },
          },
        ],
      };
    });
  });

  test('it exists', function (assert) {
    setupSession(this.owner);
    const route = this.owner.lookup('route:debit/collections/index');
    assert.ok(route);
  });

  test('afterModel loads the own transactions and open declarations', async function (assert) {
    setupSession(this.owner);
    const route = this.owner.lookup('route:debit/collections/index');
    const collections = await route.model({});

    await route.afterModel(collections, {});

    assert.strictEqual(route.ownFinances.userId, '7');
    assert.strictEqual(route.ownFinances.openCollection.id, '2');
    assert.deepEqual(
      route.ownFinances.transactions.map((transaction) => transaction.id),
      ['10']
    );
    assert.deepEqual(
      route.ownFinances.declarations.map((declaration) => declaration.id),
      ['3']
    );
    assert.deepEqual(
      route.ownFinances.outstandingTransactions.map(
        (transaction) => transaction.id
      ),
      ['11']
    );
    assert.strictEqual(this.requests.outstanding['filter[user]'], '7');
    assert.strictEqual(
      this.requests.outstanding['filter[carry_over_outstanding]'],
      'true'
    );
    assert.strictEqual(this.requests.transactions['filter[user]'], '7');
    assert.strictEqual(this.requests.transactions['filter[collection]'], '2,1');
    assert.strictEqual(this.requests.transactions.include, 'collection');
    assert.strictEqual(this.requests.declarations['filter[user]'], '7');
    assert.strictEqual(
      this.requests.declarations['filter[status]'],
      'pending,approved,partially_paid'
    );
    assert.strictEqual(this.requests.latest['page[size]'], '5');
  });

  test('afterModel leaves the own numbers empty without a current user', async function (assert) {
    setupSession(this.owner, null);
    const route = this.owner.lookup('route:debit/collections/index');
    const collections = await route.model({});

    await route.afterModel(collections, {});

    assert.strictEqual(route.ownFinances, null);
    assert.strictEqual(this.requests.transactions, undefined);
  });

  test('afterModel leaves the own numbers empty when they can not be loaded', async function (assert) {
    setupSession(this.owner);
    this.server.get('/declarations', () => new Response(500));
    const route = this.owner.lookup('route:debit/collections/index');
    const collections = await route.model({});

    await route.afterModel(collections, {});

    assert.strictEqual(route.ownFinances, null);
  });

  test('setupController passes the own numbers to the controller', async function (assert) {
    setupSession(this.owner);
    const route = this.owner.lookup('route:debit/collections/index');
    const controller = this.owner.lookup('controller:debit/collections/index');
    route.ownFinances = { userId: '7' };

    route.setupController(controller, []);

    assert.deepEqual(controller.ownFinances, { userId: '7' });
  });
});
