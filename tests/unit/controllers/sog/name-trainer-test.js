import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Controller | sog/name-trainer', function (hooks) {
  setupTest(hooks);

  test('group is empty without a group id', function (assert) {
    const controller = this.owner.lookup('controller:sog/name-trainer');
    assert.strictEqual(controller.group, null);
  });

  test('setGroupId selects the loaded group', function (assert) {
    const store = this.owner.lookup('service:store');
    const group = store.push({
      data: { id: '3', type: 'group', attributes: { name: 'Leden' } },
    });
    const controller = this.owner.lookup('controller:sog/name-trainer');

    controller.setGroupId(group);

    assert.strictEqual(controller.group, group);
  });
});
