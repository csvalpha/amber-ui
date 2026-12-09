import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { setBreakpoint } from 'amber-ui/tests/helpers/media';

class FakeMediaQueryList extends EventTarget {
  constructor(matches) {
    super();
    this.matches = matches;
  }
}

module('Unit | Service | media', function (hooks) {
  setupTest(hooks);

  test('it starts on desktop in tests', function (assert) {
    const media = this.owner.lookup('service:media');

    assert.true(media.isDesktop);
    assert.false(media.isMobile);
    assert.false(media.isTablet);
  });

  test('setBreakpoint changes the matching breakpoint', function (assert) {
    const media = this.owner.lookup('service:media');

    setBreakpoint('mobile');
    assert.true(media.isMobile);
    assert.false(media.isDesktop);

    setBreakpoint('tablet');
    assert.true(media.isTablet);
    assert.false(media.isMobile);
  });

  test('update follows the media queries', function (assert) {
    const media = this.owner.lookup('service:media');
    const mobile = new FakeMediaQueryList(true);
    const desktop = new FakeMediaQueryList(false);
    media.queries = [
      { name: 'mobile', list: mobile },
      { name: 'desktop', list: desktop },
    ];

    media.update();
    assert.true(media.isMobile);

    mobile.matches = false;
    desktop.matches = true;
    media.update();
    assert.false(media.isMobile);
    assert.true(media.isDesktop);
  });
});
