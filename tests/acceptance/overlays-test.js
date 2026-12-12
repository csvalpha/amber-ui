import { module, test } from 'qunit';
import { setupApplicationTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { click, visit } from '@ember/test-helpers';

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
});
