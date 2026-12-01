import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { fillIn, render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module('Integration | Component | input/select-input', function (hooks) {
  setupRenderingTest(hooks);

  test('it renders the options and calls onChange', async function (assert) {
    this.options = [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ];
    this.value = 'a';
    this.onChange = (value) => this.set('value', value);

    await render(hbs`<Input::SelectInput
      class='form-select'
      @options={{this.options}}
      @placeholder='letter'
      @value={{this.value}}
      @onChange={{this.onChange}}
    />`);

    assert.dom('select').hasClass('form-select');
    assert.dom('option').exists({ count: 3 });
    assert.dom('select').hasValue('a');

    await fillIn('select', 'b');
    assert.strictEqual(this.value, 'b');
  });
});
