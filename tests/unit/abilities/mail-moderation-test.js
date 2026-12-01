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

module('Unit | Ability | mail-moderation', function (hooks) {
  setupTest(hooks);

  test('logged out visitors cannot handle mail moderations', function (assert) {
    setupSession(this.owner, false);
    const ability = this.owner.lookup('ability:mail-moderation');

    assert.false(ability.canShow);
    assert.false(ability.canAccept);
    assert.false(ability.canReject);
    assert.false(ability.canDestroy);
  });

  test('logged in users can handle mail moderations', function (assert) {
    setupSession(this.owner, true);
    const ability = this.owner.lookup('ability:mail-moderation');

    assert.true(ability.canShow);
    assert.true(ability.canAccept);
    assert.true(ability.canReject);
    assert.true(ability.canDestroy);
  });
});
