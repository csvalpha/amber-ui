import { module, test } from 'qunit';
import { setupApplicationTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { authenticateSession } from 'ember-simple-auth/test-support';
import { click, currentURL, visit } from '@ember/test-helpers';

module('Acceptance | forum threads', function (hooks) {
  setupApplicationTest(hooks);
  setupMirage(hooks);

  hooks.beforeEach(async function () {
    this.server.create('user', { id: 1 });
    this.server.create('forum-category', { id: 1, name: 'Algemeen' });
    await authenticateSession({ access_token: 'token' }); // eslint-disable-line camelcase
    this.owner.lookup('service:session').hasPermission = (name) =>
      name.startsWith('forum/');

    // Serve the threads with the paging meta the API sends
    this.requestedPages = [];
    this.server.get('/forum/threads', (schema, request) => {
      const page = parseInt(request.queryParams['page[number]'] || 1, 10);
      this.requestedPages.push(page);
      return {
        data: [
          {
            id: String(page),
            type: 'threads',
            attributes: { title: `Topic on page ${page}` },
          },
        ],
        // v2 counts the records (stats[total]=count): 3 pages of page[size]
        meta: {
          stats: { total: { count: 3 * request.queryParams['page[size]'] } },
        },
      };
    });
  });

  test('a category shows page numbers and pages through its threads', async function (assert) {
    await visit('/forum/categories/1/threads');

    assert.dom('.pagination').exists('page numbers are shown');
    assert.dom('.card').includesText('Topic on page 1');

    await click('.pagination .page-link.next');

    assert.strictEqual(currentURL(), '/forum/categories/1/threads?page=2');
    assert.dom('.card').includesText('Topic on page 2');
    assert.deepEqual(this.requestedPages, [1, 2]);
  });

  test('the category appears once in the breadcrumbs', async function (assert) {
    await visit('/forum/categories/1/threads');

    const items = [...document.querySelectorAll('.breadcrumb-item')].filter(
      (item) => item.textContent.trim() === 'Algemeen'
    );
    assert.strictEqual(items.length, 1);
  });

  test('the page actions link to the selected category', async function (assert) {
    await visit('/forum/categories/1/threads');

    assert
      .dom(
        '#navbar-page-actions [data-test-link="forum.categories.category.threads.new"]'
      )
      .hasAttribute('href', '/forum/categories/1/threads/new');
  });
});
