import Controller from '@ember/controller';
import { action } from '@ember/object';
import { inject as service } from '@ember/service';
import { objectAt } from 'amber-ui/utils/array';

export default class PhotoIndexController extends Controller {
  @service router;
  @service session;

  @action
  goToPreviousPhoto() {
    return this.advanceToPhoto(-1);
  }

  @action
  goToNextPhoto() {
    return this.advanceToPhoto(1);
  }

  @action
  onSwipe(direction) {
    return this.advanceToPhoto(-direction);
  }

  advanceToPhoto(delta) {
    const photos = this.model.photoAlbum.get('sortedPhotos');
    const length = photos.length;
    const index = (photos.indexOf(this.model) + delta + length) % length;
    this.route;
    return this.router.replaceWith(
      'photo-albums.photo-album.photos.photo',
      objectAt(photos, index)
    );
  }
}
