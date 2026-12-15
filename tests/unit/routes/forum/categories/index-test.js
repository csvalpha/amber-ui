import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';

module('Unit | Route | forum/categories/index', function (hooks) {
  setupTest(hooks);
  setupMirage(hooks);

  test('it exists', function (assert) {
    const route = this.owner.lookup('route:forum/categories/index');
    assert.ok(route);
  });

  test('model resolves the categories and recent threads', async function (assert) {
    const category = this.server.create('forum-category', { name: 'Algemeen' });
    this.server.create('forum-thread', { title: 'Hallo', category });

    const route = this.owner.lookup('route:forum/categories/index');
    const model = await route.model();

    assert.deepEqual(
      model.categories.map((c) => c.name),
      ['Algemeen']
    );
    assert.deepEqual(
      model.recentThreads.map((t) => t.title),
      ['Hallo']
    );
  });
});
