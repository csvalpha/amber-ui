import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { fillIn, render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';
import { setBreakpoint } from 'amber-ui/tests/helpers/media';

module('Integration | Component | input/date-input', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    this.date = new Date(2026, 11, 1, 10, 30);
    this.onChange = (date) => this.set('date', date);
  });

  test('it clears the date when the native input is emptied', async function (assert) {
    setBreakpoint('mobile');

    await render(
      hbs`<Input::DateInput @inputId='date' @dateValue={{this.date}} @onChange={{this.onChange}} />`
    );

    assert.dom('#date').hasValue('2026-12-01');

    await fillIn('#date', '');

    assert.strictEqual(this.date, null);
    assert.dom('#date').hasValue('');
  });

  test('it only changes the date when a native date is picked', async function (assert) {
    setBreakpoint('mobile');

    await render(
      hbs`<Input::DateInput @inputId='date' @dateValue={{this.date}} @onChange={{this.onChange}} />`
    );

    await fillIn('#date', '2027-01-15');

    assert.strictEqual(this.date.getFullYear(), 2027);
    assert.strictEqual(this.date.getMonth(), 0);
    assert.strictEqual(this.date.getDate(), 15);
    assert.strictEqual(this.date.getHours(), 10);
  });

  test('it clears the date when the pikaday input is emptied', async function (assert) {
    setBreakpoint('desktop');

    await render(
      hbs`<Input::DateInput @inputId='date' @dateValue={{this.date}} @onChange={{this.onChange}} />`
    );

    assert.dom('#date').hasValue('01-12-2026');

    await fillIn('#date', '');

    assert.strictEqual(this.date, null);
  });
});
