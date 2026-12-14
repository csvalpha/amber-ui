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

  test('optionsWithResults counts the loaded answers per option', async function (assert) {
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
          attributes: { amountOfResponses: 4 },
          relationships: {
            closedQuestions: {
              data: [{ id: '1', type: 'form/closed-question' }],
            },
          },
        },
        {
          id: '1',
          type: 'form/closed-question',
          relationships: {
            options: {
              data: [
                { id: '1', type: 'form/closed-question-option' },
                { id: '2', type: 'form/closed-question-option' },
              ],
            },
          },
        },
        {
          id: '1',
          type: 'form/closed-question-option',
          attributes: { option: 'Ja' },
          relationships: {
            answers: {
              data: [
                { id: '1', type: 'form/closed-question-answer' },
                { id: '2', type: 'form/closed-question-answer' },
                { id: '3', type: 'form/closed-question-answer' },
              ],
            },
          },
        },
        {
          id: '2',
          type: 'form/closed-question-option',
          attributes: { option: 'Nee' },
          relationships: {
            answers: {
              data: [{ id: '4', type: 'form/closed-question-answer' }],
            },
          },
        },
        { id: '1', type: 'form/closed-question-answer' },
        { id: '2', type: 'form/closed-question-answer' },
        { id: '3', type: 'form/closed-question-answer' },
        { id: '4', type: 'form/closed-question-answer' },
      ],
    });
    const form = await poll.form;
    const [question] = await form.closedQuestions;
    const options = await question.options;
    await Promise.all(options.map((option) => option.answers));

    const controller = this.owner.lookup('controller:polls/poll/index');
    controller.model = { poll };

    assert.deepEqual(
      controller.optionsWithResults.map(({ label, value, percentage }) => ({
        label,
        value,
        percentage,
      })),
      [
        { label: 'Ja', value: 3, percentage: '75' },
        { label: 'Nee', value: 1, percentage: '25' },
      ]
    );
  });

  test('optionsWithResults is empty before the question has loaded', function (assert) {
    const controller = this.owner.lookup('controller:polls/poll/index');
    controller.model = {
      poll: { question: undefined, form: { get: () => undefined } },
    };

    assert.deepEqual(controller.optionsWithResults, []);
  });
});
