import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { click, fillIn, render } from '@ember/test-helpers';
import Service from '@ember/service';
import hbs from 'htmlbars-inline-precompile';

module('Rendering | Component | users/password-settings', function (hooks) {
  setupRenderingTest(hooks);

  test('submitting changes the password and goes back', async function (assert) {
    const requests = [];
    const transitions = [];
    this.owner.register(
      'service:fetch',
      class extends Service {
        async fetch(url, options) {
          requests.push([url, options.method]);
          return { ok: true };
        }
      }
    );
    this.owner.register(
      'service:flash-notice',
      class extends Service {
        sendSuccess() {}
      }
    );
    this.owner.lookup('service:router').transitionTo = (...args) =>
      transitions.push(args);
    this.model = { id: '7' };

    await render(hbs`<Users::PasswordSettings @model={{this.model}} />`);
    await fillIn('[aria-label="Oud wachtwoord"]', 'old password!');
    await fillIn('[aria-label="Wachtwoord"]', 'a new password');
    await fillIn('[aria-label="Herhaal wachtwoord"]', 'a new password');
    await click('button[type="submit"]');

    assert.deepEqual(requests, [['/users/7', 'PATCH']]);
    assert.deepEqual(transitions, [['users.user.edit.security', '7']]);
  });
});
