import EmberObject from '@ember/object';
import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { click, render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module('Integration | Component | model-form/checkbox-group', function (hooks) {
  setupRenderingTest(hooks);

  test('it adds and removes options from the model', async function (assert) {
    this.model = EmberObject.create({ choices: ['1'], errors: {} });
    this.options = [
      { value: '1', label: 'Een' },
      { value: '2', label: 'Twee' },
    ];

    await render(hbs`<ModelForm::CheckboxGroup
      @model={{this.model}}
      @property='choices'
      @options={{this.options}}
      @label='Keuzes'
      @inputIdentifier='choices'
    />`);

    assert.dom('#choices-1').isChecked();
    assert.dom('#choices-2').isNotChecked();

    await click('#choices-2');
    assert.deepEqual(this.model.choices, ['1', '2']);

    await click('#choices-1');
    assert.deepEqual(this.model.choices, ['2']);
    assert.dom('#choices-1').isNotChecked();
  });
});
