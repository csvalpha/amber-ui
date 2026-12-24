import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';

module('Unit | Model | form/response', function (hooks) {
  setupTest(hooks);
  setupMirage(hooks);

  test('saveWithAnswers saves the answers of a response that is already saved', async function (assert) {
    // An incomplete response that exists in the API: the response itself has
    // no changes, but its answers still have to be saved
    const saved = [];
    this.server.patch('/form/responses/:id', () => {
      saved.push('response');
      return {};
    });
    this.server.post('/form/open_question_answers', () => {
      saved.push('open_question_answer');
      return {
        data: { id: '3', type: 'open_question_answers' },
      };
    });

    const store = this.owner.lookup('service:store');
    const response = store.push({
      data: {
        id: '1',
        type: 'form/response',
        attributes: { completed: false },
        relationships: {
          openQuestionAnswers: { data: [] },
          closedQuestionAnswers: { data: [] },
        },
      },
    });
    const question = store.push({
      data: { id: '2', type: 'form/open-question' },
    });
    store.createRecord('form/open-question-answer', {
      response,
      question,
      answer: 'Ja',
    });

    const result = await response.saveWithAnswers();

    assert.strictEqual(result, response);
    assert.deepEqual(saved, ['open_question_answer']);
  });

  test('saveIfDirty resolves to the model when there is nothing to save', async function (assert) {
    const store = this.owner.lookup('service:store');
    const response = store.push({
      data: { id: '1', type: 'form/response' },
    });

    assert.false(response.hasDirtyAttributes);
    assert.strictEqual(await response.saveIfDirty(), response);
  });
});
