import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Route | forum/index', function (hooks) {
  setupTest(hooks);

  test('it exists', function (assert) {
    const route = this.owner.lookup('route:forum/index');
    assert.ok(route);
  });

  test('it redirects with the router service', function (assert) {
    const route = this.owner.lookup('route:forum/index');
    const calls = [];
    route.router = { transitionTo: (...args) => calls.push(args) };

    route.beforeModel();

    assert.deepEqual(calls, [['forum.categories']]);
  });
});
