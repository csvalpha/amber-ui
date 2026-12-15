import { module, test } from 'qunit';
import { setupApplicationTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { authenticateSession } from 'ember-simple-auth/test-support';
import { currentURL, settled, visit } from '@ember/test-helpers';
import { tracked } from '@glimmer/tracking';

class Permissions {
  @tracked loaded = false;
}

module('Acceptance | page actions', function (hooks) {
  setupApplicationTest(hooks);
  setupMirage(hooks);

  hooks.beforeEach(async function () {
    this.server.create('user', { id: 1 });
    await authenticateSession({ access_token: 'token' }); // eslint-disable-line camelcase
    // Grant only the forum and photo album permissions these tests need
    this.owner.lookup('service:session').hasPermission = (name) =>
      name.startsWith('forum/') ||
      name.startsWith('photo') ||
      name === 'article.create';
  });

  test('/forum redirects to the categories', async function (assert) {
    await visit('/forum');

    assert.strictEqual(currentURL(), '/forum/categories');
  });

  test('a photo album redirects to its photos', async function (assert) {
    this.server.create('photo-album', { id: 1 });

    await visit('/photo-albums/1');

    assert.strictEqual(currentURL(), '/photo-albums/1/photos');
  });

  test('route page actions render into the navbar and leave on navigation', async function (assert) {
    await visit('/articles');

    assert
      .dom('#navbar-page-actions [data-test-link="articles.new"]')
      .exists('the permitted action is forwarded from the route');
    assert.dom('#navbar-page-actions .filter-bar-filter').exists();

    await visit('/');

    assert.dom('#navbar-page-actions .page-actions-buttons').doesNotExist();
    assert.dom('#navbar-page-actions .filter-bar-filter').doesNotExist();
  });

  test('actions without permission are not rendered in the navbar', async function (assert) {
    this.owner.lookup('service:session').hasPermission = () => false;

    await visit('/articles');

    assert.dom('#navbar-page-actions .page-actions-buttons').exists();
    assert
      .dom('#navbar-page-actions [data-test-link="articles.new"]')
      .doesNotExist();
  });

  test('page actions update when the permissions load after the page', async function (assert) {
    // Mimic permissions that finish loading after the page was set up, as
    // happens right after logging in
    const permissions = new Permissions();
    this.owner.lookup('service:session').hasPermission = (name) =>
      permissions.loaded && name === 'article.update';
    this.server.create('article', { id: 1 });

    await visit('/articles/1');

    assert
      .dom('#navbar-page-actions [data-test-link="articles.article.edit"]')
      .doesNotExist('no edit button before the permissions are loaded');

    permissions.loaded = true;
    await settled();

    assert
      .dom('#navbar-page-actions [data-test-link="articles.article.edit"]')
      .exists('the edit button shows without a reload');
  });

  test('the sidebar renders for a user with every permission', async function (assert) {
    this.owner.lookup('service:session').hasPermission = () => true;

    await visit('/forum/categories');

    assert.dom('.menu-sidebar a[href="/groups"]').exists();
  });
});
