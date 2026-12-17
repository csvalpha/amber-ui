import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Route | declarations/index', function (hooks) {
  setupTest(hooks);

  test('it exists', function (assert) {
    const route = this.owner.lookup('route:declarations/index');
    assert.ok(route);
  });

  test('model maps status and booked to API filters', function (assert) {
    const route = this.owner.lookup('route:declarations/index');
    const queries = [];
    route.store = {
      queryPaged: (modelName, params) => queries.push([modelName, params]),
    };

    route.model({ page: 1, status: 'approved' });
    route.model({ page: 1, status: null });
    route.model({ page: 1, booked: 'false' });

    assert.deepEqual(queries, [
      ['declaration', { page: 1, filter: { status: 'approved' } }],
      ['declaration', { page: 1 }],
      ['declaration', { page: 1, filter: { booked: 'false' } }],
    ]);
  });
});
