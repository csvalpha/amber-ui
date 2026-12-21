import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

function transaction(collectionId, amount) {
  return {
    amount,
    belongsTo: () => ({ id: () => collectionId }),
  };
}

module('Unit | Controller | debit/collections/index', function (hooks) {
  setupTest(hooks);

  test('collectionRows sums the own amount per collection', function (assert) {
    const controller = this.owner.lookup('controller:debit/collections/index');
    controller.model = [{ id: '1' }, { id: '2' }];
    controller.ownFinances = {
      transactions: [
        transaction('1', '25.50'),
        transaction('1', '-10.00'),
        transaction('3', '99.00'),
      ],
    };

    assert.deepEqual(
      controller.collectionRows.map((row) => [
        row.collection.id,
        row.ownAmount,
      ]),
      [
        ['1', 15.5],
        ['2', null],
      ]
    );
  });

  test('collectionRows works without own numbers', function (assert) {
    const controller = this.owner.lookup('controller:debit/collections/index');
    controller.model = [{ id: '1' }];
    controller.ownFinances = null;

    assert.strictEqual(controller.collectionRows[0].ownAmount, null);
  });
});
