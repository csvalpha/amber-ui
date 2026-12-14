import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Model | form/closed-question-option', function (hooks) {
  setupTest(hooks);

  test('sumOfAnswers counts the answers', async function (assert) {
    const store = this.owner.lookup('service:store');
    const option = store.push({
      data: {
        id: '1',
        type: 'form/closed-question-option',
        relationships: {
          answers: {
            data: [
              { id: '1', type: 'form/closed-question-answer' },
              { id: '2', type: 'form/closed-question-answer' },
            ],
          },
        },
      },
      included: [
        { id: '1', type: 'form/closed-question-answer' },
        { id: '2', type: 'form/closed-question-answer' },
      ],
    });
    await option.answers;

    assert.strictEqual(option.sumOfAnswers, 2);
  });
});
