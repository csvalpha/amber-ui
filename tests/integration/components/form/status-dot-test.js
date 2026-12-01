import EmberObject from '@ember/object';
import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';
import { setupMirage } from 'ember-cli-mirage/test-support';

module('Integration | Component | form/status-dot', function (hooks) {
  setupRenderingTest(hooks);
  setupMirage(hooks);

  test('it shows the status of the form as a color', async function (assert) {
    await render(hbs`<Form::StatusDot @form={{this.form}} />`);
    assert.dom('.status-dot').hasClass('bg-success', 'without form');

    this.set('form', EmberObject.create(this.server.create('formForm').attrs));
    assert.dom('.status-dot').hasClass('bg-info', 'can respond');

    this.set(
      'form',
      EmberObject.create(this.server.create('formForm', 'opensLater').attrs)
    );
    assert.dom('.status-dot').hasClass('badge-default', 'opens later');

    this.set(
      'form',
      EmberObject.create(this.server.create('formForm', 'closed').attrs)
    );
    assert.dom('.status-dot').hasClass('badge-default', 'closed');

    this.set(
      'form',
      EmberObject.create(
        this.server.create('formForm', { currentUserResponseCompleted: true })
          .attrs
      )
    );
    assert.dom('.status-dot').hasClass('bg-success', 'response completed');
  });
});
