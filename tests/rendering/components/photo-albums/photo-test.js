import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { click, render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';
import { authenticateSession } from 'ember-simple-auth/test-support';

module('Rendering | Component | photo-albums/photo', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(async function () {
    // Showing the uploader and exif data needs a logged in user
    await authenticateSession();

    this.set('photo', {
      imageUrl: '',
      uploader: { id: '1', fullNameWithNickname: 'Henk' },
      hasExif: true,
      exifApertureValue: '2.8',
      exifFocalLength: '50',
    });
  });

  test('it shows the exif data in a horizontally scrollable table', async function (assert) {
    await render(hbs`<PhotoAlbums::Photo @model={{this.photo}} />`);

    await click('button');

    assert.dom('.table-responsive > table').exists();
    const cells = this.element.querySelectorAll('td');
    assert.dom(cells[4]).hasText('f/2.8');
    assert.dom(cells[8]).hasText('50');
  });
});
