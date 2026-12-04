import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Controller | polls/poll/index', function (hooks) {
  setupTest(hooks);

  test('submitResponse reloads the results', async function (assert) {
    const controller = this.owner.lookup('controller:polls/poll/index');
    const reloaded = [];
    controller.flashNotice = { sendSuccess() {} };
    controller.model = {
      form: { reload: () => reloaded.push('form') },
      poll: { loadResults: () => reloaded.push('results') },
      currentUserResponse: {
        saveWithAnswers: async () => {},
        reload: () => reloaded.push('response'),
      },
    };

    controller.submitResponse();
    await new Promise((resolve) => setTimeout(resolve, 10));

    assert.deepEqual(reloaded, ['response', 'form', 'results']);
  });
});
