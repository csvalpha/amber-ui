import EmberObject from '@ember/object';
import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { click, render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module('Integration | Component | model-form/radio-group', function (hooks) {
  setupRenderingTest(hooks);

  test('it sets the selected option on the model', async function (assert) {
    this.model = EmberObject.create({ visibility: 'all', errors: {} });
    this.options = [
      { value: 'all', label: 'Iedereen' },
      { value: 'members', label: 'Leden' },
    ];

    await render(hbs`<ModelForm::RadioGroup
      @model={{this.model}}
      @property='visibility'
      @options={{this.options}}
      @label='Zichtbaar voor'
      @inputIdentifier='visibility'
    />`);

    assert.dom('#visibility-all').isChecked();
    assert.dom('#visibility-members').isNotChecked();

    await click('#visibility-members');

    assert.strictEqual(this.model.visibility, 'members');
    assert.dom('#visibility-members').isChecked();
  });
});
