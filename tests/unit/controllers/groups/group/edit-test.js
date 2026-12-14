import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';

module('Unit | Controller | groups/group/edit', function (hooks) {
  setupTest(hooks);
  setupMirage(hooks);

  test('test if groupKindOptions contains options with capitalized labels', function (assert) {
    const controller = this.owner.lookup('controller:groups/group/edit');
    assert.strictEqual(
      controller.groupKindOptions.find((o) => o.value === 'bestuur').label,
      'Bestuur'
    );
    assert.strictEqual(
      controller.groupKindOptions.find((o) => o.value === 'commissie').label,
      'Commissie'
    );
    assert.strictEqual(
      controller.groupKindOptions.find((o) => o.value === 'huis').label,
      'Huis'
    );
  });

  test('submit saves the changed memberships', async function (assert) {
    this.server.patch('/groups/:id', (schema, request) => ({
      data: { id: request.params.id, type: 'groups' },
    }));
    const savedMemberships = [];
    this.server.patch('/memberships/:id', (schema, request) => {
      savedMemberships.push(request.params.id);
      return { data: { id: request.params.id, type: 'memberships' } };
    });

    const store = this.owner.lookup('service:store');
    const group = store.push({
      data: {
        id: '1',
        type: 'group',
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
        { id: '1', type: 'membership' },
        { id: '2', type: 'membership' },
      ],
    });
    store.peekRecord('membership', '1').endDate = new Date();

    const controller = this.owner.lookup('controller:groups/group/edit');
    controller.model = group;
    controller.transition = () => {};

    await controller.submit();

    assert.strictEqual(controller.errorMessage, null);
    assert.deepEqual(savedMemberships, ['1']);
  });
});
