import { module, test } from 'qunit';
import { setupApplicationTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { visit } from '@ember/test-helpers';
import config from 'amber-ui/config/environment';

module('Acceptance | google analytics', function (hooks) {
  setupApplicationTest(hooks);
  setupMirage(hooks);

  hooks.beforeEach(function () {
    config.googleAnalytics = { webPropertyId: 'G-TEST' };
  });

  hooks.afterEach(function () {
    delete config.googleAnalytics;
    delete window.gtag;
    delete window.dataLayer;
  });

  test('every page view is sent, including the first', async function (assert) {
    await visit('/login');
    await visit('/users/forgot-password');

    const pageViews = window.dataLayer
      .map((args) => [...args])
      .filter(([command]) => command === 'config');
    assert.deepEqual(
      pageViews.map(([, id, options]) => [id, options.page_path]),
      [
        ['G-TEST', '/login'],
        ['G-TEST', '/users/forgot-password'],
      ]
    );
  });
});
