import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { blur, focus, triggerKeyEvent, render, settled } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';
import { setBreakpoint } from 'amber-ui/tests/helpers/media';

module('Integration | debug', function (hooks) {
  setupRenderingTest(hooks);

  test('debug', async function (assert) {
    setBreakpoint('desktop');
    const store = this.owner.lookup('service:store');
    this.vacancy = store.push({ data: { id: '1', type: 'vacancy', attributes: { title: 'T', deadline: '2027-06-30T00:00:00.000Z' } } });
    this.noop = () => {}; this.groups = [];
    await render(hbs`<Forms::VacancyForm @model={{this.vacancy}} @groups={{this.groups}} @onSubmit={{this.noop}} @onCancel={{this.noop}} @onCoverPhotoLoaded={{this.noop}} />`);
    const input = document.querySelector('#vacancy-form-deadline');
    await focus(input);
    console.log('VISIBLE', !!document.querySelector('.pika-single:not(.is-hidden)'));
    // real backspace: keydown on input bubbles to document; select all + delete
    input.select();
    await triggerKeyEvent(input, 'keydown', 'Backspace');
    console.log('AFTER KEY', JSON.stringify(input.value), String(this.vacancy.deadline));
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await blur(input);
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await settled();
    await new Promise((r) => setTimeout(r, 100));
    console.log('AFTER BLUR', JSON.stringify(input.value), String(this.vacancy.deadline), JSON.stringify(this.vacancy.changedAttributes()));
    assert.ok(true);
  });
});
