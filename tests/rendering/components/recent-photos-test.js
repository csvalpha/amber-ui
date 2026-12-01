import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import Service from '@ember/service';
import hbs from 'htmlbars-inline-precompile';

function photo(id) {
  return {
    id,
    imageThumbUrl: `/photo-${id}.jpg`,
    photoAlbum: { id: '1' },
  };
}

module('Rendering | Component | tools/recent-photos', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    const photos = ['1', '2', '3', '4', '5'].map(photo);
    // Photo 1 and 2 have several recent comments
    const comments = [0, 0, 1, 0, 1, 2, 3, 4].map((i) => ({
      photo: Promise.resolve(photos[i]),
    }));

    class StoreStub extends Service {
      query(type) {
        const result = type === 'photo-comment' ? comments : [];
        return Promise.resolve({ toArray: () => result, ...result });
      }
    }

    class AbilitiesStub extends Service {
      can() {
        return true;
      }
    }

    this.owner.register('service:store', StoreStub);
    this.owner.register('service:abilities', AbilitiesStub);
    this.owner.setupRouter();
  });

  test('it shows each recently commented photo once', async function (assert) {
    await render(hbs`<Tools::RecentPhotos />`);

    const sources = [...this.element.querySelectorAll('.featured-picture')].map(
      (img) => img.getAttribute('src')
    );
    assert.deepEqual(sources, [
      '/photo-1.jpg',
      '/photo-2.jpg',
      '/photo-3.jpg',
      '/photo-4.jpg',
    ]);
  });
});
