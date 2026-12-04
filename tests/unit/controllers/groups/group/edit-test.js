import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { findBy } from 'amber-ui/utils/array';

module('Unit | Controller | groups/group/edit', function (hooks) {
  setupTest(hooks);

  test('test if groupKindOptions contains options with capitalized labels', function (assert) {
    const controller = this.owner.lookup('controller:groups/group/edit');
    assert.strictEqual(
      findBy(controller.groupKindOptions, 'value', 'bestuur').label,
      'Bestuur'
    );
    assert.strictEqual(
      findBy(controller.groupKindOptions, 'value', 'commissie').label,
      'Commissie'
    );
    assert.strictEqual(
      findBy(controller.groupKindOptions, 'value', 'huis').label,
      'Huis'
    );
  });
});
