import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module(
  'Unit | Route | forum/categories/category/threads/thread/index',
  function (hooks) {
    setupTest(hooks);

    test('it exists', function (assert) {
      const route = this.owner.lookup(
        'route:forum/categories/category/threads/thread/index'
      );
      assert.ok(route);
    });

    test('it redirects to the last page with the router service', function (assert) {
      const route = this.owner.lookup(
        'route:forum/categories/category/threads/thread/index'
      );
      const calls = [];
      route.router = { transitionTo: (...args) => calls.push(args) };
      route.modelFor = () => ({ amountOfPosts: 2 * route.store.perPage + 1 });

      route.beforeModel();

      assert.deepEqual(calls, [
        [
          'forum.categories.category.threads.thread.posts',
          { queryParams: { page: 3 } },
        ],
      ]);
    });
  }
);
