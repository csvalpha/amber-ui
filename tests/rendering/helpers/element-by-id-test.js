import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import hbs from 'htmlbars-inline-precompile';

module('Rendering | Helper | element-by-id', function (hooks) {
  setupRenderingTest(hooks);

  test('in-element renders into the element with that id', async function (assert) {
    await render(hbs`
      <div id='navbar-page-actions'><span class='existing'></span></div>
      {{#in-element (element-by-id 'navbar-page-actions') insertBefore=null}}
        <span class='moved'>Nieuw</span>
      {{/in-element}}
    `);

    assert.dom('#navbar-page-actions .existing').exists();
    assert.dom('#navbar-page-actions .moved').hasText('Nieuw');
  });
});
