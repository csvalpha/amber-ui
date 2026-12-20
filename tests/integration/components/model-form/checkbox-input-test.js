import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { click, render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module('Integration | Component | model-form/checkbox-input', function (hooks) {
  setupRenderingTest(hooks);

  test('clicking the label toggles the checkbox', async function (assert) {
    this.model = { paid: false, errors: {} };
    await render(
      hbs`<ModelForm::CheckboxInput @model={{this.model}} @property='paid' @label='Betaald' />`
    );

    await click('.form-check-label');

    assert.dom('[data-test-input="paid"]').isChecked();
  });
});
