import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { settled } from '@ember/test-helpers';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { Response } from 'miragejs';
import OAuth2Authenticator from 'amber-ui/authenticators/oauth2';

module('Unit | Authenticator | oauth2', function (hooks) {
  setupTest(hooks);
  setupMirage(hooks);

  // OAuth has no API version (/api/oauth/token)
  hooks.beforeEach(function () {
    this.server.namespace = '/api';
  });

  async function refreshError(owner) {
    const authenticator = new OAuth2Authenticator(owner);
    try {
      await authenticator.refreshAccessToken(7200, 'refresh');
    } catch (error) {
      return error;
    }
  }

  test('a refused refresh token is a terminal failure', async function (assert) {
    this.server.post(
      '/oauth/token',
      () => new Response(400, {}, { error: 'invalid_grant' })
    );

    const error = await refreshError(this.owner);

    assert.true(error.isTerminal);
  });

  test('a server error is not a terminal failure', async function (assert) {
    this.server.post(
      '/oauth/token',
      () => new Response(503, {}, { error: 'unavailable' })
    );

    const error = await refreshError(this.owner);

    assert.false(error.isTerminal);
  });

  test('a failed refresh by the timer is not an unhandled rejection', async function (assert) {
    this.server.post('/oauth/token', () => new Response(503));
    const onUnhandled = () => assert.step('unhandled');
    window.addEventListener('unhandledrejection', onUnhandled);

    const authenticator = new OAuth2Authenticator(this.owner);
    // The timer of ember-simple-auth does nothing with the promise
    authenticator._refreshAccessToken(7200, 'refresh');
    await settled();
    await new Promise((resolve) => setTimeout(resolve, 50));
    window.removeEventListener('unhandledrejection', onUnhandled);

    assert.verifySteps([]);
  });
});
