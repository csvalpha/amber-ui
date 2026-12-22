import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { triggerKeyEvent } from '@ember/test-helpers';

module(
  'Unit | Route | photo-albums/photo-album/photos/photo/index',
  function (hooks) {
    setupTest(hooks);

    test('it exists', function (assert) {
      const route = this.owner.lookup(
        'route:photo-albums/photo-album/photos/photo/index'
      );
      assert.ok(route);
    });

    test('arrow keys go to the previous and next photo while the page is open', async function (assert) {
      const route = this.owner.lookup(
        'route:photo-albums/photo-album/photos/photo/index'
      );
      const calls = [];
      route.controller = {
        goToPreviousPhoto: () => calls.push('previous'),
        goToNextPhoto: () => calls.push('next'),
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
