import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render, settled } from '@ember/test-helpers';
import { selectFiles } from 'ember-file-upload/test-support';
import hbs from 'htmlbars-inline-precompile';

module('Rendering | Component | photo-uploader', function (hooks) {
  setupRenderingTest(hooks);

  test('it renders the drop area', async function (assert) {
    await render(hbs`<PhotoUploader @url='/api/v1/x/dropzone' />`);
    assert.dom('.photo-uploader').exists();
  });

  test('a file that is too large is rejected without uploading', async function (assert) {
    await render(
      hbs`<PhotoUploader @url='/api/v1/x/dropzone' @maxFilesize={{0.000001}} />`
    );
    await selectFiles(
      'input[type=file]',
      new File(['abcdef'], 'big.png', { type: 'image/png' })
    );
    await settled();
    assert.dom('.photo-uploader-file').includesText('te groot');
  });

  test('a file of the wrong type is rejected without uploading', async function (assert) {
    await render(hbs`<PhotoUploader @url='/api/v1/x/dropzone' />`);
    await selectFiles(
      'input[type=file]',
      new File(['abc'], 'doc.pdf', { type: 'application/pdf' })
    );
    await settled();
    assert.dom('.photo-uploader-file').includesText('Alleen jpg of png');
  });
});
