import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { fillIn, render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module('Integration | Component | input/time-input', function (hooks) {
  setupRenderingTest(hooks);

  test('it only changes the time of the date', async function (assert) {
    this.date = new Date(2026, 11, 1, 10, 30);
    this.onChange = (date) => this.set('date', date);

    await render(
      hbs`<Input::TimeInput @inputId='time' @dateValue={{this.date}} @onChange={{this.onChange}} />`
    );

    assert.dom('#time').hasValue('10:30');

    await fillIn('#time', '18:45');

    assert.strictEqual(this.date.getHours(), 18);
    assert.strictEqual(this.date.getMinutes(), 45);
    assert.strictEqual(this.date.getDate(), 1);
  });
});
