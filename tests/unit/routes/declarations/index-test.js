import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Route | declarations/index', function (hooks) {
  setupTest(hooks);

  test('it exists', function (assert) {
    const route = this.owner.lookup('route:declarations/index');
    assert.ok(route);
  });

  test('it links to the declarations download', function (assert) {
    const route = this.owner.lookup('route:declarations/index');
    assert.deepEqual(
      route.pageActions.map((pageAction) => pageAction.link),
      ['declarations.new', 'declarations.download']
    );
  });

  test('model maps status and notBooked to API filters', function (assert) {
    const route = this.owner.lookup('route:declarations/index');
    const queries = [];
    route.store = {
      queryPaged: (modelName, params) => queries.push([modelName, params]),
    };

    route.model({ page: 1, status: 'approved' });
    route.model({ page: 1, status: null });
    route.model({ page: 1, notBooked: true });
    route.model({ page: 1, notBooked: false });

    assert.deepEqual(queries, [
      ['declaration', { page: 1, filter: { status: 'approved' } }],
      ['declaration', { page: 1 }],
      ['declaration', { page: 1, filter: { booked: false } }],
      ['declaration', { page: 1 }],
    ]);
  });
});
