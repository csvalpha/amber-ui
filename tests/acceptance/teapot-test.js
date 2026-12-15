import { module, test } from 'qunit';
import { setupApplicationTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { visit } from '@ember/test-helpers';

module('Acceptance | teapot', function (hooks) {
  setupApplicationTest(hooks);
  setupMirage(hooks);

  test('/coffee loads the video from the site root', async function (assert) {
    await visit('/coffee');

    assert
      .dom('.teapot-video source')
      .hasAttribute('src', '/images/teapot.mp4');
  });
});
