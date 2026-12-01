import Component from '@glimmer/component';
import { inject as service } from '@ember/service';

export default class Photos extends Component {
  @service store;

  photoAlbums = this.store.query('photo-album', {
    sort: '-updated_at',
    page: { number: '1', size: this.amountOfAlbumsToShow },
  });

  get amountOfAlbumsToShow() {
    return this.args.doubleActivityColumns ? 2 : 4;
  }
}
