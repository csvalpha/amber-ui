import Service from '@ember/service';
import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

function setupSession(owner, permissions = []) {
  owner.register(
    'service:session',
    class extends Service {
      hasPermission(name) {
        return permissions.includes(name);
      }
    }
  );
}

module('Unit | Ability | activity', function (hooks) {
  setupTest(hooks);

  test('users without permissions cannot create, show or destroy activities', function (assert) {
    setupSession(this.owner);
    const ability = this.owner.lookup('ability:activity');

    assert.false(ability.canCreate);
    assert.false(ability.canShow);
    assert.false(ability.canDestroy);
  });

  test('users with permissions can create, show and destroy activities', function (assert) {
    setupSession(this.owner, [
      'activity.create',
      'activity.read',
      'activity.destroy',
    ]);
    const ability = this.owner.lookup('ability:activity');

    assert.true(ability.canCreate);
    assert.true(ability.canShow);
    assert.true(ability.canDestroy);
  });
});
