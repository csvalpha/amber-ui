import FilterableAndSortableController from 'amber-ui/controllers/application/filterable-and-sortable';
import { action } from '@ember/object';
import { inject as service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { firstObject } from 'amber-ui/utils/array';

export default class PhotoCommentsIndexController extends FilterableAndSortableController {
  @service flashNotice;

  @tracked sortedAttribute = 'updated_at';
  @tracked sortedAscending = false;

  queryParams = ['search', 'sort', 'page'];

  routeOnEnter = 'photo-albums.photo-album.photos.photo';
  sortableAttributes = [
    {
      value: 'updated_at',
      label: 'Laatste reactie',
    },
  ];

  @action
  selectFirstItem() {
    if (this.routeOnEnter && this.model.length > 0) {
      const routeOnEnterParam = this.routeOnEnterParam || 'id';
      this.router.transitionTo(
        this.routeOnEnter,
        firstObject(this.model).photoAlbum,
        firstObject(this.model)[routeOnEnterParam]
      );
    }
  }
}
