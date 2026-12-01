import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import {
  bindKeyboardShortcuts,
  unbindKeyboardShortcuts,
} from 'ember-keyboard-shortcuts';

function pressRightArrow(element) {
  element.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      keyCode: 39,
      which: 39,
      bubbles: true,
    })
  );
}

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

    test('arrow keys only change page outside of text fields', function (assert) {
      assert.expect(2);

      const route = this.owner.lookup(
        'route:forum/categories/category/threads/thread/posts/index'
      );
      const sentActions = [];
      const context = {
        keyboardShortcuts: route.keyboardShortcuts,
        send: (action) => sentActions.push(action),
      };
      const textarea = document.createElement('textarea');
      document.body.appendChild(textarea);
      bindKeyboardShortcuts(context);

      try {
        pressRightArrow(textarea);
        assert.deepEqual(sentActions, [], 'ignored in a textarea');

        pressRightArrow(document.body);
        assert.deepEqual(sentActions, ['goToNextPage'], 'works on the page');
      } finally {
        unbindKeyboardShortcuts(context);
        textarea.remove();
      }
    });
  }
);
