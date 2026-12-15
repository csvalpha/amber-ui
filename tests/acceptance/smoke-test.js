import { Response } from 'miragejs';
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

  test('the public home page renders its content', async function (assert) {
    await visit('/');

    assert.strictEqual(currentURL(), '/');
    assert.dom('.public').exists();
    assert.dom('.public .row').exists();
  });

  test('the public home page still renders when the backend is down', async function (assert) {
    this.server.get('/articles', () => new Response(503));
    this.server.get('/activities', () => new Response(503));
    this.server.get('/static_pages', () => new Response(503));

    await visit('/');

    assert.dom('.public').exists();
  });
});
