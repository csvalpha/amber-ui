import { module, test } from 'qunit';
import { setupApplicationTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { visit, currentURL } from '@ember/test-helpers';

module('Acceptance | smoke', function (hooks) {
  setupApplicationTest(hooks);
  setupMirage(hooks);

  test('the app boots and renders the login page', async function (assert) {
    await visit('/login');

    assert.strictEqual(currentURL(), '/login');
    assert.dom('form').exists();
  });
});
