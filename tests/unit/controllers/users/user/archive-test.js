import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import Service from '@ember/service';

module('Unit | Controller | users/user/archive', function (hooks) {
  setupTest(hooks);

  hooks.beforeEach(function () {
    const calls = [];
    this.calls = calls;
    const router = this.owner.lookup('service:router');
    router.replaceWith = (...args) => calls.push(['replaceWith', ...args]);
    router.transitionTo = (...args) => calls.push(['transitionTo', ...args]);
    this.owner.register(
      'service:flash-notice',
      class extends Service {
        sendSuccess(message) {
          calls.push(['flash', message]);
        }
      }
    );
    this.model = {
      id: '7',
      unloadRecord: () => calls.push(['unloadRecord']),
    };
  });

  function stubFetch(owner, status, calls) {
    owner.register(
      'service:fetch',
      class extends Service {
        post(url) {
          calls.push(['post', url]);
          return Promise.resolve({ ok: status < 300, status });
        }
      }
    );
  }

  test('archiving posts to the archive endpoint and goes to the users list', async function (assert) {
    stubFetch(this.owner, 204, this.calls);
    const controller = this.owner.lookup('controller:users/user/archive');
    controller.model = this.model;

    await controller.archive();

    assert.deepEqual(this.calls, [
      ['post', '/users/7/archive'],
      ['unloadRecord'],
      ['flash', 'Gebruiker wordt gearchiveerd.'],
      ['replaceWith', 'users'],
    ]);
    assert.strictEqual(controller.errorMessage, null);
  });

  test('a refused archive shows an error and stays on the page', async function (assert) {
    stubFetch(this.owner, 403, this.calls);
    const controller = this.owner.lookup('controller:users/user/archive');
    controller.model = this.model;

    await controller.archive();

    assert.deepEqual(this.calls, [['post', '/users/7/archive']]);
    assert.strictEqual(
      controller.errorMessage,
      'Je mag deze gebruiker niet archiveren.'
    );
    assert.false(controller.isArchiving);
  });

  test('cancel goes back to the user', function (assert) {
    const controller = this.owner.lookup('controller:users/user/archive');
    controller.model = this.model;

    controller.cancel();

    assert.deepEqual(this.calls, [['transitionTo', 'users.user', this.model]]);
  });
});
