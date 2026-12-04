import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Controller | polls/poll/index', function (hooks) {
  setupTest(hooks);

  test('submitResponse reloads the answers of every option', async function (assert) {
    const controller = this.owner.lookup('controller:polls/poll/index');
    const reloaded = [];
    const option = (name) => ({
      hasMany: () => ({
        reload: async () => reloaded.push(name),
      }),
    });
    const question = { get: () => [option('a'), option('b')] };
    const form = {
      reload: async () => reloaded.push('form'),
      get: () => [question],
    };
    controller.flashNotice = { sendSuccess() {} };
    controller.model = {
      form,
      currentUserResponse: {
        saveWithAnswers: async () => {},
        reload: async () => reloaded.push('response'),
      },
    };

    controller.submitResponse();
    await new Promise((resolve) => setTimeout(resolve, 10));

    assert.ok(reloaded.includes('form'), 'form is reloaded');
    assert.ok(reloaded.includes('response'), 'response is reloaded');
    assert.ok(reloaded.includes('a'), 'answers of option a are reloaded');
    assert.ok(reloaded.includes('b'), 'answers of option b are reloaded');
  });
});
