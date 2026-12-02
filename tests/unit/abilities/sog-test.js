import Service from '@ember/service';
import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

function setupSession(owner, isAuthenticated) {
  owner.register(
    'service:session',
    class extends Service {
      isAuthenticated = isAuthenticated;
    }
  );
}

module('Unit | Ability | sog', function (hooks) {
  setupTest(hooks);

  test('logged out visitors cannot show sog', function (assert) {
    setupSession(this.owner, false);
    const ability = this.owner.lookup('ability:sog');

    assert.false(ability.canShow);
  });

  test('logged in users can show sog', function (assert) {
    setupSession(this.owner, true);
    const ability = this.owner.lookup('ability:sog');

    assert.true(ability.canShow);
  });
});
