import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render, settled } from '@ember/test-helpers';
import { selectFiles } from 'ember-file-upload/test-support';
import hbs from 'htmlbars-inline-precompile';

module('Rendering | Component | model-form/file-input', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    this.model = { errors: [] };
    this.loaded = [];
    this.loadedCallback = (file) => this.loaded.push(file);
  });

  test('a valid image is read and passed to the callback', async function (assert) {
    await render(
      hbs`<ModelForm::FileInput @label='Foto' @model={{this.model}} @property='photo' @loadedCallback={{this.loadedCallback}} />`
    );

    const file = new File(['abc'], 'photo.png', { type: 'image/png' });
    await selectFiles('input[type=file]', file);
    await settled();

    assert.strictEqual(this.loaded.length, 1);
    assert.strictEqual(this.loaded[0].name, 'photo.png');
    assert.true(this.loaded[0].data.startsWith('data:image/png;base64,'));
    assert.dom('.alert').doesNotExist();
  });

  test('a file with an unsupported extension is rejected', async function (assert) {
    await render(
      hbs`<ModelForm::FileInput @label='Foto' @model={{this.model}} @property='photo' @loadedCallback={{this.loadedCallback}} />`
    );

    const file = new File(['abc'], 'doc.pdf', { type: 'application/pdf' });
    await selectFiles('input[type=file]', file);
    await settled();

    assert.strictEqual(this.loaded.length, 0);
    assert.dom('.alert-danger').includesText('bestandsextensie');
  });
});
