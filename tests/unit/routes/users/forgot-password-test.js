import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Route | users/forgot-password', function (hooks) {
  setupTest(hooks);

  test('it has a breadcrumb', function (assert) {
    const route = this.owner.lookup('route:users/forgot-password');
    assert.deepEqual(route.buildRouteInfoMetadata().breadcrumb, {
      title: 'Wachtwoord vergeten',
    });
  });
});
