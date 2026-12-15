import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

let album;
let photos = [];

module('Unit | Model | photo-album', function (hooks) {
  setupTest(hooks);

  hooks.beforeEach(function () {
    const store = this.owner.lookup('service:store');
    photos = [
      store.createRecord('photo'),
      store.createRecord('photo'),
      store.createRecord('photo'),
    ];
    album = store.createRecord('photo-album', { photos });
  });

  test('Photo count', function (assert) {
    assert.expect(2);
    photos[0].amountOfTags = 0;
    photos[1].amountOfTags = 1;
    photos[2].amountOfTags = 5;
    assert.strictEqual(album.amountOfPhotos, 3, 'Amount of photos is correct');
    assert.strictEqual(
      album.amountOfTaggedPhotos,
      2,
      'Amount of tagged photos in album is correct'
    );
  });

  test('Visibility defaults to members', function (assert) {
    assert.strictEqual(album.visibility, 'members');
    assert.false(album.isPublic);
  });

  test('Public visibility', function (assert) {
    album.visibility = 'public';
    assert.true(album.isPublic);
  });

  test('Visibility options match the visibilities of the API', function (assert) {
    assert.deepEqual(
      album.visibilityOptions.map((option) => option.value),
      ['public', 'alumni', 'members']
    );
  });
});
