import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module('Integration | Component | public/index/photo-albums', function (hooks) {
  setupRenderingTest(hooks);
  setupMirage(hooks);

  hooks.beforeEach(function () {
    this.owner.lookup('service:intl').setLocale('nl');
  });

  test('it renders the photo albums', async function (assert) {
    this.server.create('photo-album', { title: 'Kamp' });

    await render(hbs`<Public::Index::PhotoAlbums />`);

    assert.dom('.photo-albums-wrapper').includesText('Kamp');
    assert.dom('.public-no-items-text').doesNotExist();
    assert.dom('.btn-primary').exists();
  });

  test('it renders a message without photo albums', async function (assert) {
    await render(hbs`<Public::Index::PhotoAlbums />`);

    assert.dom('.public-no-items-text').exists();
    assert.dom('.btn-primary').doesNotExist();
  });
});
