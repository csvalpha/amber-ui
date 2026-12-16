import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

function transaction(userId, amount) {
  return {
    amount,
    user: { id: userId, fullName: `Lid ${userId}` },
    belongsTo: () => ({ id: () => userId }),
  };
}

module('Unit | Controller | debit/collections/new', function (hooks) {
  setupTest(hooks);

  test('outstandingRows sums the outstanding amount per member', function (assert) {
    const controller = this.owner.lookup('controller:debit/collections/new');
    controller.outstanding = [
      transaction('1', '-50.00'),
      transaction('2', '-20.00'),
      transaction('1', '-12.25'),
    ];

    assert.deepEqual(
      controller.outstandingRows.map((row) => [row.user.id, row.amount]),
      [
        ['1', 62.25],
        ['2', 20],
      ]
    );
    assert.strictEqual(controller.outstandingTotal, 82.25);
  });

  test('outstandingRows is empty when nothing is loaded', function (assert) {
    const controller = this.owner.lookup('controller:debit/collections/new');
    controller.outstanding = null;

    assert.deepEqual(controller.outstandingRows, []);
    assert.strictEqual(controller.outstandingTotal, 0);
  });
});
