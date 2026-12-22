import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { triggerKeyEvent } from '@ember/test-helpers';

module(
  'Unit | Route | forum/categories/category/threads/thread/posts/index',
  function (hooks) {
    setupTest(hooks);

    test('it exists', function (assert) {
      const route = this.owner.lookup(
        'route:forum/categories/category/threads/thread/posts/index'
      );
      assert.ok(route);
    });

    test('arrow keys go to the previous and next page while the page is open', async function (assert) {
      const route = this.owner.lookup(
        'route:forum/categories/category/threads/thread/posts/index'
      );
      const calls = [];
      route.controller = {
        goToPreviousPage: () => calls.push('previous'),
        goToNextPage: () => calls.push('next'),
      };

      route.activate();
      await triggerKeyEvent(document.body, 'keydown', 'ArrowLeft');
      await triggerKeyEvent(document.body, 'keydown', 'ArrowRight');
      assert.deepEqual(calls, ['previous', 'next']);

      route.deactivate();
      await triggerKeyEvent(document.body, 'keydown', 'ArrowRight');
      assert.deepEqual(calls, ['previous', 'next'], 'removed on deactivate');
    });
  }
);
