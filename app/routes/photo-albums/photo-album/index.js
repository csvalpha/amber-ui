import { ApplicationRoute } from 'amber-ui/routes/application/application';
import { service } from '@ember/service';

export default class PhotoAlbumIndexRoute extends ApplicationRoute {
  @service router;

  beforeModel() {
    this.router.transitionTo('photo-albums.photo-album.photos');
  }
}
