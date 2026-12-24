import Service from '@ember/service';
import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

function setup(owner, { permissions = [], memberOf = [] } = {}) {
  owner.register(
    'service:session',
    class extends Service {
      isAuthenticated = true;
      currentUser = {
        memberships: Promise.resolve([
          ...memberOf.map((id) => ({
            userIsCurrentlyMember: true,
            belongsTo: () => ({ id: () => id }),
          })),
          {
            userIsCurrentlyMember: false,
            belongsTo: () => ({ id: () => '9' }),
          },
        ]),
      };

      hasPermission(name) {
        return permissions.includes(name);
      }
    }
  );
  const route = owner.lookup('route:declarations/download');
  const queries = [];
  route.store = {
    queryAll: async (modelName, params) => {
      queries.push([modelName, params]);
      return [{ id: '7' }, { id: '8' }, { id: '9' }];
    },
  };
  return { route, queries };
}

module('Unit | Route | declarations/download', function (hooks) {
  setupTest(hooks);

  test('the treasurer can download every committee that allows declarations', async function (assert) {
    const { route, queries } = setup(this.owner, {
      permissions: ['declaration.read'],
    });

    const groups = await route.model();

    assert.deepEqual(
      groups.map((group) => group.id),
      ['7', '8', '9']
    );
    assert.deepEqual(queries, [
      [
        'group',
        // eslint-disable-next-line camelcase -- API filter name
        { filter: { declarations_allowed: true }, sort: 'name' },
      ],
    ]);
  });

  test('a member can only download the committees they are in now', async function (assert) {
    const { route } = setup(this.owner, { memberOf: ['8'] });

    const groups = await route.model();

    assert.deepEqual(
      groups.map((group) => group.id),
      ['8']
    );
  });
});
