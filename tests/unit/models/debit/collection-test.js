import { run } from '@ember/runloop';
import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';

function collectionPayload() {
  return {
    data: {
      id: '1',
      type: 'debit/collections',
      attributes: { name: 'Incasso' },
      relationships: {
        transactions: { data: [{ id: '2', type: 'debit/transactions' }] },
      },
    },
    included: [
      {
        id: '2',
        type: 'debit/transactions',
        attributes: { description: 'Bier', amount: '10.0' },
      },
    ],
  };
}

module('Unit | Model | debit/collection', function (hooks) {
  setupTest(hooks);
  setupMirage(hooks);

  test('isFinalized', function (assert) {
    const collection = run(() =>
      this.owner.lookup('service:store').createRecord('debit/collection')
    );
    assert.false(collection.isFinalized);

    run(() => collection.set('finalizedAt', new Date()));
    assert.true(collection.isFinalized);
  });

  test('saveWithTransactions waits for the changed transactions to be saved', async function (assert) {
    this.server.get('/debit/collections/:id', collectionPayload);
    this.server.patch('/debit/collections/:id', collectionPayload);
    this.server.patch('/debit/transactions/:id', () => ({
      data: {
        id: '2',
        type: 'debit/transactions',
        attributes: { description: 'Bier', amount: '12.5' },
      },
    }));

    const store = this.owner.lookup('service:store');
    const collection = await store.findRecord('debit/collection', '1', {
      include: 'transactions',
    });
    const [transaction] = [...(await collection.transactions)];
    // The number input of the edit form sets a string
    transaction.amount = '12.5';

    await collection.saveWithTransactions();

    assert.false(transaction.hasDirtyAttributes);
    assert.strictEqual(transaction.amount, 12.5);
  });

  test('saveWithTransactions throws when a transaction can not be saved', async function (assert) {
    this.server.get('/debit/collections/:id', collectionPayload);
    this.server.patch('/debit/collections/:id', collectionPayload);
    this.server.patch('/debit/transactions/:id', () => ({}), 500);

    const store = this.owner.lookup('service:store');
    const collection = await store.findRecord('debit/collection', '1', {
      include: 'transactions',
    });
    const [transaction] = [...(await collection.transactions)];
    transaction.amount = '12.5';

    await assert.rejects(
      collection.saveWithTransactions(),
      /Er is 1 transacties niet juist opgeslagen/
    );
  });
});
