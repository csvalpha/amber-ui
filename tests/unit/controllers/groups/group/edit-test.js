import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Controller | groups/group/edit', function (hooks) {
  setupTest(hooks);

  test('test if groupKindOptions contains options with capitalized labels', function (assert) {
    const controller = this.owner.lookup('controller:groups/group/edit');
    assert.strictEqual(
      controller.groupKindOptions.findBy('value', 'bestuur').label,
      'Bestuur'
    );
    assert.strictEqual(
      controller.groupKindOptions.findBy('value', 'commissie').label,
      'Commissie'
    );
    assert.strictEqual(
      controller.groupKindOptions.findBy('value', 'huis').label,
      'Huis'
    );
  });
});
