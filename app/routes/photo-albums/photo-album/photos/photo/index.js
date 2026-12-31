import { ApplicationRoute } from 'amber-ui/routes/application/application';
import { bindArrowKeys } from 'amber-ui/utils/arrow-keys';
import { service } from '@ember/service';

export default class PhotoIndexRoute extends ApplicationRoute {
  @service intl;

  get breadcrumb() {
    // Not set when the photo could not be opened
    const photo = this.controller?.model;
    const allAlbumPhotos = photo?.photoAlbum.get('sortedPhotos');
    if (!allAlbumPhotos) {
      return { title: 'Foto' };
    }

    const photoAlbumPhotosLength = allAlbumPhotos.length;
    const currentPhotoIndex = allAlbumPhotos.indexOf(photo) + 1;

    return { title: `Foto ${currentPhotoIndex} van ${photoAlbumPhotosLength}` };
  }

  get pageActions() {
    return [
      {
        link: 'photo-albums.photo-album.photos.photo.destroy',
        linkArgument: this.controller.model,
        title: 'Foto verwijderen',
        icon: 'trash',
        canAccess: this.abilities.can('destroy photos'),
      },
    ];
  }

  activate() {
    this.unbindArrowKeys = bindArrowKeys({
      previous: () => this.controller.goToPreviousPhoto(),
      next: () => this.controller.goToNextPhoto(),
    });
  }

  deactivate() {
    this.unbindArrowKeys();
  }
}
