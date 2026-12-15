import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';

module('Unit | Model | poll', function (hooks) {
  setupTest(hooks);
  setupMirage(hooks);

  test('question is undefined while the form has not loaded', async function (assert) {
    this.server.get('/form/forms/:id', (schema, request) => ({
      data: { id: request.params.id, type: 'forms' },
    }));
    const store = this.owner.lookup('service:store');
    const poll = store.push({
      data: {
        id: '1',
        type: 'poll',
        relationships: { form: { data: { id: '1', type: 'form/form' } } },
      },
    });

    assert.strictEqual(poll.question, undefined);

    await poll.form;
    assert.strictEqual(poll.question, undefined);
  });

  test('question is the first closed question of the loaded form', async function (assert) {
    const store = this.owner.lookup('service:store');
    const poll = store.push({
      data: {
        id: '1',
        type: 'poll',
        relationships: { form: { data: { id: '1', type: 'form/form' } } },
      },
      included: [
        {
          id: '1',
          type: 'form/form',
          relationships: {
            closedQuestions: {
              data: [{ id: '2', type: 'form/closed-question' }],
            },
          },
        },
        { id: '2', type: 'form/closed-question' },
      ],
    });

    const form = await poll.form;
    await form.closedQuestions;

    assert.strictEqual(poll.question.id, '2');
  });
});
