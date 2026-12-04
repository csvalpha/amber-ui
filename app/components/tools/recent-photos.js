import Component from '@glimmer/component';
import { inject as service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { toArray } from 'amber-ui/utils/array';

const AMOUNT_OF_PHOTOS = 4;
// Load more comments than photos, so we still have enough photos when
// some photos have several recent comments
const AMOUNT_OF_COMMENTS = 20;

export default class RecentPhotos extends Component {
  @service store;
  @service abilities;
  @tracked photosWithComments = [];
  @tracked albums = [];

  constructor() {
    super(...arguments);
    if (this.abilities.can('show photo-comments')) {
      this.loadPhotosWithComments();
    }
    this.loadAlbums();
  }

  async loadPhotosWithComments() {
    /* eslint-disable camelcase */
    const comments = await this.store.query('photo-comment', {
      sort: '-created_at',
      include: 'photo',
      page: { number: '1', size: AMOUNT_OF_COMMENTS },
    });
    /* eslint-enable camelcase */

    const photos = [];
    for (const comment of toArray(comments)) {
      const photo = await comment.photo;
      if (photo && !photos.includes(photo)) photos.push(photo);
      if (photos.length === AMOUNT_OF_PHOTOS) break;
    }
    if (!this.isDestroying) this.photosWithComments = photos;
  }

  async loadAlbums() {
    const albums = await this.store.query('photo-album', {
      sort: '-date',
      page: { number: '1', size: 3 },
    });
    if (!this.isDestroying) this.albums = albums;
  }
}
