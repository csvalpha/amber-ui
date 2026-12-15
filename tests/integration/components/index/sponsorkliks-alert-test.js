import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

const firefoxLink = 'a[href*="addons.mozilla.org"]';

module('Integration | Component | index/sponsorkliks-alert', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    this.chrome = Object.getOwnPropertyDescriptor(window, 'chrome');
    // Pretend no browser, the tests set the one they need
    Object.defineProperty(window, 'chrome', {
      value: undefined,
      configurable: true,
      writable: true,
    });
    localStorage.removeItem('sponsorkliksExtensionPopupClosed');
  });

  hooks.afterEach(function () {
    delete navigator.userAgent;
    if (this.chrome) {
      Object.defineProperty(window, 'chrome', this.chrome);
    } else {
      delete window.chrome;
    }
  });

  function setUserAgent(userAgent) {
    Object.defineProperty(navigator, 'userAgent', {
      value: userAgent,
      configurable: true,
    });
  }

  test('it shows the Firefox extension in Firefox', async function (assert) {
    setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0'
    );

    await render(hbs`<Index::SponsorkliksAlert />`);

    assert.dom('.alert').exists();
    assert.dom(firefoxLink).exists();
  });

  test('it hides the alert in other browsers', async function (assert) {
    setUserAgent(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15'
    );

    await render(hbs`<Index::SponsorkliksAlert />`);

    assert.dom('.alert').doesNotExist();
  });
});
