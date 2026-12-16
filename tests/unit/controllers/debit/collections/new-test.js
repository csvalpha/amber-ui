import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

function user(id, outstandingAmount) {
  return { id, fullName: `Lid ${id}`, outstandingAmount };
}

module('Unit | Controller | debit/collections/new', function (hooks) {
  setupTest(hooks);

  test('outstandingRows lists the outstanding amount per member', function (assert) {
    const controller = this.owner.lookup('controller:debit/collections/new');
    controller.outstanding = [user('1', 62.25), user('2', 20)];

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
