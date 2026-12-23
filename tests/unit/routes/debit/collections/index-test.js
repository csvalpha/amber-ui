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
        meta: { stats: { total: { count: 2 } } },
      };
    });
    this.server.get('/debit/transactions', (schema, request) => {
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
    this.server.get('/users/:id', (schema, request) => ({
      data: {
        id: request.params.id,
        type: 'users',
        attributes: { outstanding_amount: '50.0' },
      },
    }));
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
    assert.strictEqual(route.ownFinances.outstandingAmount, 50);
    assert.strictEqual(this.requests.transactions['filter[user_id]'], '7');
    assert.strictEqual(
      this.requests.transactions['filter[collection_id]'],
      '2,1'
    );
    assert.strictEqual(this.requests.transactions.include, 'collection');
    assert.strictEqual(this.requests.declarations['filter[user_id]'], '7');
    assert.strictEqual(
      this.requests.declarations['filter[status]'],
      'pending,approved,partially_paid'
    );
    assert.strictEqual(this.requests.latest['page[size]'], '5');
  });

  test('afterModel loads every page of the own transactions and declarations', async function (assert) {
    setupSession(this.owner);
    // 130 records: a full first page and a part of a second one
    const page = (type, attributes) => (schema, request) => {
      const number = Number(request.queryParams['page[number]']);
      const first = (number - 1) * 100 + 1;
      const count = number === 1 ? 100 : 30;
      return {
        data: Array.from({ length: count }, (_, i) => ({
          id: String(first + i),
          type,
          attributes,
        })),
        meta: { stats: { total: { count: 130 } } },
      };
    };
    this.server.get(
      '/debit/transactions',
      page('transactions', { amount: '1.0' })
    );
    this.server.get(
      '/declarations',
      page('declarations', { amount: '1.0', status: 'pending' })
    );
    const route = this.owner.lookup('route:debit/collections/index');
    const collections = await route.model({});

    await route.afterModel(collections, {});

    assert.strictEqual(route.ownFinances.transactions.length, 130);
    assert.strictEqual(route.ownFinances.declarations.length, 130);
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
