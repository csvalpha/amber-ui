import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render, settled } from '@ember/test-helpers';
import { selectFiles } from 'ember-file-upload/test-support';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { Response } from 'miragejs';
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

  module('uploading', function (nestedHooks) {
    setupMirage(nestedHooks);

    nestedHooks.beforeEach(function () {
      this.requests = [];
      this.server.post('/x/dropzone', (schema, request) => {
        this.requests.push(request);
        return new Response(201);
      });
    });

    test('a valid photo is posted as "file" with the given headers', async function (assert) {
      this.headers = { Authorization: 'Bearer abc' };
      await render(
        hbs`<PhotoUploader @url='/api/v1/x/dropzone' @headers={{this.headers}} />`
      );
      await selectFiles(
        'input[type=file]',
        new File(['abc'], 'photo.png', { type: 'image/png' })
      );
      await settled();

      assert.strictEqual(this.requests.length, 1);
      assert.strictEqual(
        this.requests[0].requestHeaders.Authorization,
        'Bearer abc'
      );
      assert.true(this.requests[0].requestBody.has('file'));
      assert.dom('.photo-uploader-file').includesText('geüpload');
    });

    test('a photo with an empty MIME type is accepted by extension', async function (assert) {
      await render(hbs`<PhotoUploader @url='/api/v1/x/dropzone' />`);
      await selectFiles(
        'input[type=file]',
        new File(['abc'], 'PHOTO.JPG', { type: '' })
      );
      await settled();

      assert.strictEqual(this.requests.length, 1);
      assert.dom('.photo-uploader-file').includesText('geüpload');
    });

    test('a failed upload shows an error', async function (assert) {
      this.server.post('/x/dropzone', () => new Response(500));
      await render(hbs`<PhotoUploader @url='/api/v1/x/dropzone' />`);
      await selectFiles(
        'input[type=file]',
        new File(['abc'], 'photo.png', { type: 'image/png' })
      );
      await settled();

      assert.dom('.photo-uploader-file').includesText('Uploaden mislukt');
    });
  });
});
