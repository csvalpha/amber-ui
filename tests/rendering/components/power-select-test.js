import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render, click, fillIn } from '@ember/test-helpers';
import hbs from 'htmlbars-inline-precompile';

module('Rendering | Component | power select', function (hooks) {
  setupRenderingTest(hooks);
  test('search and select works', async function (assert) {
    this.options = ['one', 'two', 'three'];
    this.search = async (term) => this.options.filter((o) => o.includes(term));
    this.sel = null;
    this.change = (v) => this.set('sel', v);
    await render(hbs`<PowerSelect @searchEnabled={{true}} @search={{this.search}} @selected={{this.sel}} @onChange={{this.change}} as |o|>{{o}}</PowerSelect>
    <PowerSelect @options={{this.options}} @selected={{this.sel}} @onChange={{this.change}} as |o|>{{o}}</PowerSelect>`);
    await click('.ember-power-select-trigger');
    await fillIn('.ember-power-select-search-input', 'tw');

    assert.dom('.ember-power-select-option').exists({ count: 1 });
    await click('.ember-power-select-option');
    assert.strictEqual(this.sel, 'two');
  });
});
