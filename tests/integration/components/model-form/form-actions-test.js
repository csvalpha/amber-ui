import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module('Integration | Component | model-form/form-actions', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    this.model = this.owner.lookup('service:store').createRecord('article');
  });

  test('it shows no errors for a new record', async function (assert) {
    await render(hbs`<ModelForm::FormActions @errors={{this.model.errors}} />`);

    assert.dom('.form-submit-error').doesNotExist();
  });

  test('it lists the errors of the record', async function (assert) {
    this.model.errors.add('title', 'moet opgegeven zijn');

    await render(hbs`<ModelForm::FormActions @errors={{this.model.errors}} />`);

    assert.dom('.form-submit-error').exists();
    assert.dom('.form-submit-error li').hasText('moet opgegeven zijn');
  });

  test('it shows the error message', async function (assert) {
    await render(
      hbs`<ModelForm::FormActions @errors={{this.model.errors}} @errorMessage='Opslaan mislukt' />`
    );

    assert.dom('.form-submit-error').includesText('Opslaan mislukt');
  });
});
