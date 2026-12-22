import { module, test } from 'qunit';
import { setupApplicationTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { authenticateSession } from 'ember-simple-auth/test-support';
import { currentURL, visit } from '@ember/test-helpers';

module('Acceptance | forum', function (hooks) {
  setupApplicationTest(hooks);
  setupMirage(hooks);

  hooks.beforeEach(async function () {
    this.server.create('user', { id: 1 });
    await authenticateSession({ access_token: 'token' }); // eslint-disable-line camelcase
    this.owner.lookup('service:session').hasPermission = (name) =>
      name.startsWith('forum/');
    this.server.post('/forum/threads/:id/mark_read', () => ({}));
    const context = this;
    this.server.get('/forum/posts', function (schema, { queryParams }) {
      context.postsPage = queryParams['page[number]'];
      const json = this.serialize(schema.forumPosts.all());
      // v2 counts the records (stats[total]=count): 3 pages of page[size]
      const count = 3 * queryParams['page[size]'];
      json.meta = { stats: { total: { count } } };
      return json;
    });
  });

  test('opening a thread shows its last page', async function (assert) {
    const category = this.server.create('forum-category', { id: 1 });
    const { perPage } = this.owner.lookup('service:store');
    this.server.create('forum-thread', {
      id: 2,
      category,
      amountOfPosts: 2 * perPage + 1,
    });

    await visit('/forum/categories/1/threads/2');

    assert.strictEqual(
      currentURL(),
      '/forum/categories/1/threads/2/posts?page=3'
    );
    assert.strictEqual(this.postsPage, '3');
  });

  test('a thread without posts opens on the first page', async function (assert) {
    const category = this.server.create('forum-category', { id: 1 });
    this.server.create('forum-thread', { id: 2, category, amountOfPosts: 0 });

    await visit('/forum/categories/1/threads/2');

    assert.strictEqual(
      currentURL(),
      '/forum/categories/1/threads/2/posts?page=1'
    );
  });

  test('a page after the last one goes to the last page', async function (assert) {
    const category = this.server.create('forum-category', { id: 1 });
    this.server.create('forum-thread', { id: 2, category });

    await visit('/forum/categories/1/threads/2/posts?page=5');

    assert.strictEqual(
      currentURL(),
      '/forum/categories/1/threads/2/posts?page=3'
    );
    assert.strictEqual(this.postsPage, '3');
  });
});
