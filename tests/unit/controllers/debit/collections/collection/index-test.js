/* eslint-disable camelcase -- the API payloads use snake_case keys */
import Service from '@ember/service';
import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

function setupServices(owner, post) {
  const flashes = [];
  owner.register(
    'service:fetch',
    class extends Service {
      post = post;
    }
  );
  owner.register(
    'service:flash-notice',
    class extends Service {
      sendSuccess(message) {
        flashes.push(['success', message]);
      }

      sendWarning(message) {
        flashes.push(['warning', message]);
      }
    }
  );
  return flashes;
}

function collection(id, { reload = async () => {} } = {}) {
  return {
    id,
    reload,
    hasMany: () => ({ reload }),
  };
}

function setupController(owner, model) {
  const controller = owner.lookup(
    'controller:debit/collections/collection/index'
  );
  controller.model = model;
  controller.transitions = [];
  controller.router = {
    transitionTo: (...args) => controller.transitions.push(args),
  };
  return controller;
}

module(
  'Unit | Controller | debit/collections/collection/index',
  function (hooks) {
    setupTest(hooks);

    let originalConfirm;
    hooks.beforeEach(function () {
      originalConfirm = window.confirm;
      window.confirm = () => true;
    });
    hooks.afterEach(function () {
      window.confirm = originalConfirm;
    });

    test('showPendingCredits for the treasurer or a member with credits', function (assert) {
      setupServices(this.owner, async () => ({ ok: true }));
      let canFinalize = true;
      this.owner.register(
        'service:abilities',
        class extends Service {
          can() {
            return canFinalize;
          }
        }
      );
      const controller = setupController(this.owner, {
        pendingDeclarationCredits: [],
      });
      assert.true(controller.showPendingCredits);

      canFinalize = false;
      controller.model = { pendingDeclarationCredits: [] };
      assert.false(controller.showPendingCredits);

      controller.model = { pendingDeclarationCredits: [{ amount: '5.0' }] };
      assert.true(controller.showPendingCredits);
    });

    test('pendingCredits adds the member from the transactions', function (assert) {
      setupServices(this.owner, async () => ({ ok: true }));
      const jan = { fullName: 'Jan' };
      const transactions = [
        { user: jan, belongsTo: () => ({ id: () => '7' }) },
        { user: { fullName: 'Piet' }, belongsTo: () => ({ id: () => '8' }) },
      ];
      const controller = setupController(this.owner, {
        pendingDeclarationCredits: [
          { user_id: 7, amount: '5.0' },
          { user_id: 9, amount: '1.0' },
        ],
        hasMany: () => ({ value: () => transactions }),
      });

      assert.strictEqual(controller.pendingCredits[0].user, jan);
      assert.strictEqual(controller.pendingCredits[0].amount, '5.0');
      assert.strictEqual(controller.pendingCredits[1].user, undefined);
    });

    test('pendingCreditsTotal sums the credits', function (assert) {
      setupServices(this.owner, async () => ({ ok: true }));
      const controller = setupController(this.owner, {
        pendingDeclarationCredits: [{ amount: '12.50' }, { amount: '7.25' }],
      });
      assert.strictEqual(controller.pendingCreditsTotal, 19.75);

      controller.model = { pendingDeclarationCredits: null };
      assert.strictEqual(controller.pendingCreditsTotal, 0);
    });

    test('a successful finalize reloads and downloads the sepa file', async function (assert) {
      const flashes = setupServices(this.owner, async () => ({ ok: true }));
      const controller = setupController(this.owner, collection('5'));

      await controller.finalize();

      assert.false(controller.isFinalizing);
      assert.strictEqual(controller.finalizeErrors, null);
      assert.strictEqual(flashes[0][0], 'success');
      assert.deepEqual(controller.transitions, [
        ['debit.collections.collection.sepa', '5'],
      ]);
    });

    test('a second click while finalizing is ignored', async function (assert) {
      let calls = 0;
      let resolvePost;
      setupServices(this.owner, () => {
        calls += 1;
        return new Promise((resolve) => (resolvePost = resolve));
      });
      const controller = setupController(this.owner, collection('5'));

      const first = controller.finalize();
      assert.true(controller.isFinalizing);
      await controller.finalize();
      resolvePost({ ok: true });
      await first;

      assert.strictEqual(calls, 1);
      assert.false(controller.isFinalizing);
    });

    test('API errors are shown', async function (assert) {
      setupServices(this.owner, async () => ({
        ok: false,
        json: async () => ({ errors: [{ title: 'Al definitief' }] }),
      }));
      const controller = setupController(this.owner, collection('5'));

      await controller.finalize();

      assert.deepEqual(controller.finalizeErrors, [{ title: 'Al definitief' }]);
      assert.deepEqual(controller.transitions, []);
    });

    test('an unreadable error response or network error shows the fallback', async function (assert) {
      setupServices(this.owner, async () => ({
        ok: false,
        json: async () => {
          throw new SyntaxError('Unexpected token');
        },
      }));
      const controller = setupController(this.owner, collection('5'));
      await controller.finalize();
      assert.deepEqual(controller.finalizeErrors, [
        { title: 'Er ging iets mis' },
      ]);

      this.owner.lookup('service:fetch').post = async () => {
        throw new TypeError('Failed to fetch');
      };
      controller.finalizeErrors = null;
      await controller.finalize();
      assert.deepEqual(controller.finalizeErrors, [
        { title: 'Er ging iets mis' },
      ]);
      assert.false(controller.isFinalizing);
    });

    test('a failed reload warns without retrying the finalize', async function (assert) {
      const flashes = setupServices(this.owner, async () => ({ ok: true }));
      const controller = setupController(
        this.owner,
        collection('5', {
          reload: async () => {
            throw new Error('offline');
          },
        })
      );

      await controller.finalize();

      assert.strictEqual(controller.finalizeErrors, null);
      assert.deepEqual(
        flashes.map(([type]) => type),
        ['success', 'warning']
      );
      assert.deepEqual(controller.transitions, []);
    });

    test('cancelling the confirmation does nothing', async function (assert) {
      let calls = 0;
      setupServices(this.owner, async () => {
        calls += 1;
        return { ok: true };
      });
      window.confirm = () => false;
      const controller = setupController(this.owner, collection('5'));

      await controller.finalize();

      assert.strictEqual(calls, 0);
    });
    test('groupedTransactions adds up amounts that are still strings', function (assert) {
      const user = { get: () => '1' };
      const transaction = (amount) => ({
        get: (key) => (key === 'user' ? user : amount),
      });
      const controller = setupController(this.owner, {
        transactions: [transaction(10), transaction('2.5')],
      });

      const [group] = controller.groupedTransactions;

      assert.strictEqual(group.totalTransactionAmount, '12.50');
      assert.strictEqual(group.transactions.length, 2);
    });
  }
);
