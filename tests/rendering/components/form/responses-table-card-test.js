import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { click, render } from '@ember/test-helpers';
import Service from '@ember/service';
import hbs from 'htmlbars-inline-precompile';

module('Rendering | Component | form/responses-table-card', function (hooks) {
  setupRenderingTest(hooks);

  test('the copy button copies the usernames', async function (assert) {
    const flashes = [];
    this.owner.register(
      'service:flash-notice',
      class extends Service {
        sendSuccess(message) {
          flashes.push(['success', message]);
        }

        sendError(message) {
          flashes.push(['error', message]);
        }
      }
    );
    this.owner.register(
      'service:session',
      class extends Service {
        currentUser = { username: 'me' };
      }
    );

    const copied = [];
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (text) => copied.push(text) },
    });

    const user = (username) => ({ get: () => username });
    this.form = {
      amountOfResponses: 3,
      currentUserResponseCompleted: false,
      responses: Promise.resolve(
        ['anna', 'me', 'bert'].map((username) => user(username))
      ),
    };

    try {
      await render(hbs`<Form::ResponsesTableCard @form={{this.form}} />`);
      await click('button');
    } finally {
      // Removes the stub, so navigator.clipboard comes from the prototype again
      delete navigator.clipboard;
    }

    assert.deepEqual(copied, ['anna\nbert']);
    assert.deepEqual(flashes, [['success', 'Gebruikersnamen gekopieerd!']]);
  });
});
