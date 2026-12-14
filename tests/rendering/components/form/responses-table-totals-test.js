import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module('Rendering | Component | form/responses-table-totals', function (hooks) {
  setupRenderingTest(hooks);

  test('it shows no vegetarians before the form has loaded', async function (assert) {
    await render(
      hbs`<table><Form::ResponsesTableTotals @showAllergyInfo={{true}} /></table>`
    );

    assert.dom('th:last-child strong').hasText('0');
  });
});
