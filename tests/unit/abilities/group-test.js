import Service from '@ember/service';
import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';

module('Unit | Ability | group', function (hooks) {
  setupTest(hooks);
  setupMirage(hooks);

  hooks.beforeEach(function () {
    const store = this.owner.lookup('service:store');
    store.push({
      data: [
        { type: 'group', id: '1', attributes: { name: 'Bestuur' } },
        { type: 'group', id: '2', attributes: { name: 'Leden' } },
        { type: 'group', id: '3', attributes: { name: 'Huis' } },
        { type: 'user', id: '1' },
        ...['1', '2'].map((id) => ({
          type: 'membership',
          id,
          attributes: { startDate: new Date(2020, 0, 1) },
          relationships: {
            user: { data: { type: 'user', id: '1' } },
            group: { data: { type: 'group', id } },
          },
        })),
      ],
    });
    const user = store.peekRecord('user', '1');
    this.owner.register(
      'service:session',
      class extends Service {
        isAuthenticated = true;
        currentUser = user;
        permissions = [];
        hasPermission(name) {
          return this.permissions.includes(name);
        }
      }
    );
    this.canEdit = (id) => {
      const ability = this.owner.factoryFor('ability:group').create();
      ability.model = store.peekRecord('group', id);
      return ability.canEdit;
    };
  });

  test('a current member can edit the group, except Leden', function (assert) {
    assert.true(this.canEdit('1'));
    assert.false(this.canEdit('2'));
    assert.false(this.canEdit('3'));
  });

  test('group.update can edit every group', function (assert) {
    this.owner.lookup('service:session').permissions = ['group.update'];

    assert.true(this.canEdit('3'));
  });
});
