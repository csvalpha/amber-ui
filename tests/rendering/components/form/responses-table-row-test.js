import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import hbs from 'htmlbars-inline-precompile';

module('Rendering | Component | form/responses-table-row', function (hooks) {
  setupRenderingTest(hooks);

  test('it renders the user and the answers of the question', async function (assert) {
    this.owner.setupRouter();

    this.form = { sortedQuestions: [{ id: '1' }, { id: '2' }] };
    this.response = {
      id: '10',
      user: { id: '5', fullNameWithNickname: 'Anna A' },
      // The row loads this promise with the global `load` helper of
      // ember-async-data, so this test fails when that package is removed
      groupedAnswersPromise: Promise.resolve({
        1: [{ option: { option: 'Yes' } }, { answer: 'Extra' }],
        2: [{ answer: 'Second' }],
      }),
    };

    await render(
      hbs`<table><tbody><Form::ResponsesTableRow @form={{this.form}} @response={{this.response}} /></tbody></table>`
    );

    const cells = [...this.element.querySelectorAll('td')].map((cell) =>
      cell.textContent.trim().replace(/\s+/g, ' ')
    );
    assert.deepEqual(cells, ['Anna A', 'Yes Extra', 'Second']);
  });
});
