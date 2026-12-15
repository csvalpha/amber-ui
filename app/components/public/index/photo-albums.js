import Component from '@glimmer/component';
import { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';

export default class Photos extends Component {
  @service store;

  // store.query returns a plain promise, which #each can't iterate
  @tracked photoAlbums = [];

  constructor() {
    super(...arguments);

    this.store
      .query('photo-album', {
        sort: '-updated_at',
        page: { number: '1', size: this.amountOfAlbumsToShow },
      })
      .then((result) => {
        this.photoAlbums = result;
      });
  }

  get amountOfAlbumsToShow() {
    return this.args.doubleActivityColumns ? 2 : 4;
  }
}
