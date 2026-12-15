import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Route | photo-albums/photo-album/index', function (hooks) {
  setupTest(hooks);

  test('it exists', function (assert) {
    const route = this.owner.lookup('route:photo-albums/photo-album/index');
    assert.ok(route);
  });

  test('it redirects with the router service', function (assert) {
    const route = this.owner.lookup('route:photo-albums/photo-album/index');
    const calls = [];
    route.router = { transitionTo: (...args) => calls.push(args) };

    route.beforeModel();

    assert.deepEqual(calls, [['photo-albums.photo-album.photos']]);
  });
});
