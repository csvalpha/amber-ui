import Service from '@ember/service';
import EmberObject from '@ember/object';
import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

function setupSession(owner, permissions = []) {
  owner.register(
    'service:session',
    class extends Service {
      isAuthenticated = true;
      currentUser = EmberObject.create({ id: '1' });
      hasPermission(name) {
        return permissions.includes(name);
      }
    }
  );
}

function group({ declarationsAllowed = true, memberIds = [] } = {}) {
  const memberships = memberIds.map((id) => ({
    userIsCurrentlyMember: true,
    get: () => id,
  }));
  return EmberObject.create({
    name: 'Barcie',
    declarationsAllowed,
    memberships: { content: memberships },
  });
}

module('Unit | Ability | group', function (hooks) {
  setupTest(hooks);

  test('a member can download the declarations of the committee', function (assert) {
    setupSession(this.owner);
    const ability = this.owner.lookup('ability:group');

    ability.model = group({ memberIds: ['1'] });
    assert.true(ability.canDownloadDeclarations);
  });

  test('a non-member can not download the declarations', function (assert) {
    setupSession(this.owner);
    const ability = this.owner.lookup('ability:group');

    ability.model = group({ memberIds: ['2'] });
    assert.false(ability.canDownloadDeclarations);
  });

  test('a member can not download when the group has no declarations', function (assert) {
    setupSession(this.owner);
    const ability = this.owner.lookup('ability:group');

    ability.model = group({ declarationsAllowed: false, memberIds: ['1'] });
    assert.false(ability.canDownloadDeclarations);
  });

  test('the treasurer can download the declarations of any group', function (assert) {
    setupSession(this.owner, ['declaration.read']);
    const ability = this.owner.lookup('ability:group');

    ability.model = group({ declarationsAllowed: false });
    assert.true(ability.canDownloadDeclarations);
  });
});
