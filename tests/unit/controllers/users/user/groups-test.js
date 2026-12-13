import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import moment from 'moment';

module('Unit | Controller | users/user/groups', function (hooks) {
  setupTest(hooks);

  test('it splits the loaded memberships in current and old', async function (assert) {
    const store = this.owner.lookup('service:store');
    const past = moment().subtract(2, 'years').toDate();
    const ended = moment().subtract(1, 'year').toDate();

    const user = store.push({
      data: {
        id: '1',
        type: 'user',
        relationships: {
          memberships: {
            data: [
              { id: '1', type: 'membership' },
              { id: '2', type: 'membership' },
            ],
          },
        },
      },
      included: [
        { id: '1', type: 'membership', attributes: { startDate: past } },
        {
          id: '2',
          type: 'membership',
          attributes: { startDate: past, endDate: ended },
        },
      ],
    });
    await user.memberships;

    const controller = this.owner.lookup('controller:users/user/groups');
    controller.model = user;

    assert.deepEqual(
      controller.currentMemberships.map((membership) => membership.id),
      ['1']
    );
    assert.deepEqual(
      controller.oldMemberships.map((membership) => membership.id),
      ['2']
    );
  });

  test('it has no memberships before they are loaded', function (assert) {
    const controller = this.owner.lookup('controller:users/user/groups');
    controller.model = { memberships: { content: null } };

    assert.deepEqual(controller.currentMemberships, []);
    assert.false(controller.currentMembershipsExist);
  });
});
