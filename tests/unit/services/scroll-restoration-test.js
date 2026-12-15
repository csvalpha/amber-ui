import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Service | scroll-restoration', function (hooks) {
  setupTest(hooks);

  hooks.beforeEach(function () {
    this.originalState = window.history.state;
    this.originalScrollTo = window.scrollTo;
    this.originalRequestAnimationFrame = window.requestAnimationFrame;
    this.originalCancelAnimationFrame = window.cancelAnimationFrame;
    window.cancelAnimationFrame = () => {};
    this.scrolls = [];
    window.scrollTo = (x, y) => this.scrolls.push({ x, y });
    this.service = this.owner.lookup('service:scroll-restoration');
  });

  hooks.afterEach(function () {
    window.history.replaceState(this.originalState, '');
    window.scrollTo = this.originalScrollTo;
    window.requestAnimationFrame = this.originalRequestAnimationFrame;
    window.cancelAnimationFrame = this.originalCancelAnimationFrame;
  });

  test('it scrolls to the top on a new history entry', function (assert) {
    const targets = [];
    this.service.scrollTo = (position) => targets.push(position);
    window.history.replaceState({ uuid: 'new' }, '');

    this.service.restorePosition();

    assert.deepEqual(targets, [{ x: 0, y: 0 }]);
    assert.strictEqual(this.service.key, 'new');
  });

  test('it restores the position of an entry the user returns to', function (assert) {
    const targets = [];
    this.service.scrollTo = (position) => targets.push(position);

    window.history.replaceState({ uuid: 'list' }, '');
    this.service.restorePosition();
    this.service.positions.set('list', { x: 0, y: 500 });

    window.history.replaceState({ uuid: 'detail' }, '');
    this.service.restorePosition();
    window.history.replaceState({ uuid: 'list' }, '');
    this.service.restorePosition();

    assert.deepEqual(targets, [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 500 },
    ]);
  });

  test('savePosition stores the scroll position of the current entry', function (assert) {
    this.service.savePosition();
    assert.strictEqual(this.service.positions.size, 0, 'nothing before load');

    this.service.key = 'list';
    this.service.savePosition();

    assert.deepEqual(this.service.positions.get('list'), {
      x: window.scrollX,
      y: window.scrollY,
    });
  });

  test('scrollTo waits until the page is high enough', function (assert) {
    const frames = [];
    window.requestAnimationFrame = (callback) => frames.push(callback);
    const y = document.documentElement.scrollHeight + 1000;

    this.service.scrollTo({ x: 0, y });
    frames.shift()();
    assert.deepEqual(this.scrolls, [], 'not yet scrolled');

    // It gives up waiting after a while and scrolls as far as it can.
    while (frames.length) {
      frames.shift()();
    }
    assert.deepEqual(this.scrolls, [{ x: 0, y }]);
  });

  test('scrollTo scrolls right away when the page is high enough', function (assert) {
    window.requestAnimationFrame = (callback) => callback();

    this.service.scrollTo({ x: 0, y: 0 });

    assert.deepEqual(this.scrolls, [{ x: 0, y: 0 }]);
  });
});
