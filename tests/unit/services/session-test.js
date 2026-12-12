import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Service | session', function (hooks) {
  setupTest(hooks);

  test('handleAuthentication loads the user before retrying the attempted transition', async function (assert) {
    const session = this.owner.lookup('service:session');
    const calls = [];

    session.loadUser = async () => {
      await Promise.resolve();
      calls.push('loadUser');
    };
    session.attemptedTransition = { retry: () => calls.push('retry') };

    await session.handleAuthentication('index');

    assert.deepEqual(calls, ['loadUser', 'retry']);
  });

  test('handleAuthentication does not redirect when loading the user fails', async function (assert) {
    const session = this.owner.lookup('service:session');
    const calls = [];

    session.loadUser = async () => {
      throw new Error('API down');
    };
    session.invalidate = async () => calls.push('invalidate');
    session.attemptedTransition = { retry: () => calls.push('retry') };

    await session.handleAuthentication('index');

    assert.deepEqual(calls, ['invalidate']);
  });
});
