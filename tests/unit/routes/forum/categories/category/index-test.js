import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Route | forum/categories/category/index', function (hooks) {
  setupTest(hooks);

  test('it exists', function (assert) {
    const route = this.owner.lookup('route:forum/categories/category/index');
    assert.ok(route);
  });

  test('it redirects with the router service', function (assert) {
    const route = this.owner.lookup('route:forum/categories/category/index');
    const calls = [];
    route.router = { transitionTo: (...args) => calls.push(args) };

    route.beforeModel();

    assert.deepEqual(calls, [['forum.categories.category.threads']]);
  });
});
