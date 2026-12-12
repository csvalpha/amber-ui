import { module, test } from 'qunit';
import { setupApplicationTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { click, settled, visit } from '@ember/test-helpers';

module('Acceptance | overlays', function (hooks) {
  setupApplicationTest(hooks);
  setupMirage(hooks);

  test('the public activity modal opens in the overlay destination', async function (assert) {
    this.server.create('activity', { title: 'Borrel', location: 'Sociëteit' });

    await visit('/');
    await click('[data-test-public-activity-card]');

    assert.dom('#overlay-destination .public-index-activity-modal').exists();
    assert.dom('#overlay-destination .modal-title').hasText('Borrel');

    await click('#overlay-destination .modal-footer button');

    assert.dom('.public-index-activity-modal').doesNotExist();
  });

  test('the sidebar backdrop renders in the overlay destination and closes the sidebar', async function (assert) {
    await visit('/');
    this.owner.lookup('service:layout-manager').leftSideBarOpen = true;
    await settled();

    assert
      .dom('#overlay-destination .close-left-sidebar-panel')
      .hasClass('open');

    await click('#overlay-destination .close-left-sidebar-panel');

    assert
      .dom('#overlay-destination .close-left-sidebar-panel')
      .doesNotHaveClass('open');
  });

  test('the room advert modal renders in the overlay destination', async function (assert) {
    this.server.get('/room_adverts', () => ({
      data: [],
      meta: { total_pages: 0 }, // eslint-disable-line camelcase
    }));

    await visit('/public/room-forum');

    assert.dom('#overlay-destination #room-advert-modal').exists();
  });
});
