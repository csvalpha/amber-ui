/* eslint-disable camelcase -- the API filter names use snake_case */
import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Route | declarations/index', function (hooks) {
  setupTest(hooks);

  test('it exists', function (assert) {
    const route = this.owner.lookup('route:declarations/index');
    assert.ok(route);
  });

  test('model maps status and fiscal year to API filters', function (assert) {
    const route = this.owner.lookup('route:declarations/index');
    const queries = [];
    route.store = {
      queryPaged: (modelName, params) => queries.push([modelName, params]),
    };

    route.model({ page: 1, status: 'approved', fiscalYear: '2025' });
    route.model({ page: 1, status: null, fiscalYear: null });

    assert.deepEqual(queries, [
      [
        'declaration',
        { page: 1, filter: { status: 'approved', fiscal_year: '2025' } },
      ],
      ['declaration', { page: 1 }],
    ]);
  });
});
