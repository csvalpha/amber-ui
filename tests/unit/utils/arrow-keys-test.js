import { bindArrowKeys } from 'amber-ui/utils/arrow-keys';
import { module, test } from 'qunit';
import { triggerKeyEvent } from '@ember/test-helpers';
import { setupTest } from 'ember-qunit';

module('Unit | Utility | arrow-keys', function (hooks) {
  setupTest(hooks);

  hooks.beforeEach(function () {
    this.calls = [];
    this.unbind = bindArrowKeys({
      previous: () => this.calls.push('previous'),
      next: () => this.calls.push('next'),
    });
  });

  hooks.afterEach(function () {
    this.unbind();
  });

  test('left and up go to the previous, right and down to the next', async function (assert) {
    for (const key of ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown']) {
      await triggerKeyEvent(document.body, 'keydown', key);
    }

    assert.deepEqual(this.calls, ['previous', 'previous', 'next', 'next']);
  });

  test('other keys and key combinations are ignored', async function (assert) {
    await triggerKeyEvent(document.body, 'keydown', 'Enter');
    await triggerKeyEvent(document.body, 'keydown', 'ArrowLeft', {
      altKey: true,
    });

    assert.deepEqual(this.calls, []);
  });

  test('keys pressed in a text field are ignored', async function (assert) {
    const fields = ['input', 'textarea', 'select', 'div'].map((tagName) =>
      document.createElement(tagName)
    );
    fields.at(-1).contentEditable = 'true';
    document.body.append(...fields);

    try {
      for (const field of fields) {
        await triggerKeyEvent(field, 'keydown', 'ArrowRight');
      }
    } finally {
      fields.forEach((field) => field.remove());
    }

    assert.deepEqual(this.calls, []);
  });

  test('unbinding removes the listener', async function (assert) {
    this.unbind();
    await triggerKeyEvent(document.body, 'keydown', 'ArrowRight');

    assert.deepEqual(this.calls, []);
  });
});
