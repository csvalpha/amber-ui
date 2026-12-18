import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { authenticateSession } from 'ember-simple-auth/test-support';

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

  test('loadUser loads the permissions and memberships of the current user', async function (assert) {
    await authenticateSession();
    const session = this.owner.lookup('service:session');
    const loaded = [];
    const user = {
      id: '1',
      get permissions() {
        loaded.push('permissions');
        return Promise.resolve([]);
      },
      get memberships() {
        loaded.push('memberships');
        return Promise.resolve([]);
      },
    };
    this.owner.lookup('service:store').query = async () => [user];

    await session.loadUser();

    assert.deepEqual(loaded, ['permissions', 'memberships']);
    assert.strictEqual(session.currentUser, user);
  });

  test('loadUser still sets the user when the memberships are refused', async function (assert) {
    await authenticateSession();
    const session = this.owner.lookup('service:session');
    const user = {
      id: '1',
      permissions: Promise.resolve([]),
      get memberships() {
        return Promise.reject(new Error('403 Forbidden'));
      },
    };
    this.owner.lookup('service:store').query = async () => [user];

    await session.loadUser();

    assert.strictEqual(session.currentUser, user);
  });
});
