import Service from '@ember/service';
import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

function setupSession(owner, permissions) {
  owner.register(
    'service:session',
    class extends Service {
      isAuthenticated = true;
      currentUser = { id: '1' };
      hasPermission(permission) {
        return permissions.includes(permission);
      }
    }
  );
}

module('Unit | Ability | user', function (hooks) {
  setupTest(hooks);

  test('users with user.destroy can archive other users', function (assert) {
    setupSession(this.owner, ['user.destroy']);
    const ability = this.owner.lookup('ability:user');
    ability.model = { id: '2' };

    assert.true(ability.canArchive);
  });

  test('nobody can archive themselves', function (assert) {
    setupSession(this.owner, ['user.destroy']);
    const ability = this.owner.lookup('ability:user');
    ability.model = { id: '1' };

    assert.false(ability.canArchive);
  });

  test('users without user.destroy cannot archive users', function (assert) {
    setupSession(this.owner, ['user.update']);
    const ability = this.owner.lookup('ability:user');
    ability.model = { id: '2' };

    assert.false(ability.canArchive);
  });
});
