import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Controller | users/user/destroy', function (hooks) {
  setupTest(hooks);

  test('it has the destroy and cancel actions', function (assert) {
    const controller = this.owner.lookup('controller:users/user/destroy');
    assert.strictEqual(typeof controller.destroyModel, 'function');
    assert.strictEqual(typeof controller.cancel, 'function');
    assert.strictEqual(controller.successTransitionTarget, 'users');
    assert.strictEqual(controller.cancelTransitionTarget, 'users.user');
  });
});
