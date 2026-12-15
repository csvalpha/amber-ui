import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';

module('Unit | Model | form/form', function (hooks) {
  setupTest(hooks);
  setupMirage(hooks);

  test('saveWithQuestions saves the form, its questions and their options', async function (assert) {
    const saved = [];
    const respond = (type) => (schema, request) => {
      saved.push(`${type}:${request.params.id}`);
      return { data: { id: request.params.id, type } };
    };
    this.server.patch('/form/forms/:id', respond('forms'));
    this.server.patch('/form/open_questions/:id', respond('open_questions'));
    this.server.patch(
      '/form/closed_questions/:id',
      respond('closed_questions')
    );
    this.server.patch(
      '/form/closed_question_options/:id',
      respond('closed_question_options')
    );

    const store = this.owner.lookup('service:store');
    const form = store.push({
      data: {
        id: '1',
        type: 'form/form',
        relationships: {
          openQuestions: { data: [{ id: '2', type: 'form/open-question' }] },
          closedQuestions: {
            data: [{ id: '3', type: 'form/closed-question' }],
          },
        },
      },
      included: [
        { id: '2', type: 'form/open-question' },
        {
          id: '3',
          type: 'form/closed-question',
          relationships: {
            options: {
              data: [{ id: '4', type: 'form/closed-question-option' }],
            },
          },
        },
        { id: '4', type: 'form/closed-question-option' },
      ],
    });

    const result = await form.saveWithQuestions();

    assert.strictEqual(result, form);
    assert.deepEqual(saved.toSorted(), [
      'closed_question_options:4',
      'closed_questions:3',
      'forms:1',
      'open_questions:2',
    ]);
  });

  test('saveWithQuestions loads questions and options that are not loaded yet', async function (assert) {
    const loaded = [];
    const saved = [];
    const find = (type, relationships) => (schema, request) => {
      loaded.push(`${type}:${request.params.id}`);
      return { data: { id: request.params.id, type, relationships } };
    };
    const respond = (type) => (schema, request) => {
      saved.push(`${type}:${request.params.id}`);
      return { data: { id: request.params.id, type } };
    };
    this.server.get('/form/open_questions/:id', find('open_questions'));
    this.server.get(
      '/form/closed_questions/:id',
      find('closed_questions', {
        options: { data: [{ id: '4', type: 'closed_question_options' }] },
      })
    );
    this.server.get(
      '/form/closed_question_options/:id',
      find('closed_question_options')
    );
    this.server.patch('/form/forms/:id', respond('forms'));
    this.server.patch('/form/open_questions/:id', respond('open_questions'));
    this.server.patch(
      '/form/closed_questions/:id',
      respond('closed_questions')
    );
    this.server.patch(
      '/form/closed_question_options/:id',
      respond('closed_question_options')
    );

    const store = this.owner.lookup('service:store');
    // Only the linkage: the questions and options still have to be loaded
    const form = store.push({
      data: {
        id: '1',
        type: 'form/form',
        relationships: {
          openQuestions: { data: [{ id: '2', type: 'form/open-question' }] },
          closedQuestions: {
            data: [{ id: '3', type: 'form/closed-question' }],
          },
        },
      },
    });

    await form.saveWithQuestions();

    assert.deepEqual(loaded.toSorted(), [
      'closed_question_options:4',
      'closed_questions:3',
      'open_questions:2',
    ]);
    assert.deepEqual(saved.toSorted(), [
      'closed_question_options:4',
      'closed_questions:3',
      'forms:1',
      'open_questions:2',
    ]);
  });
});
