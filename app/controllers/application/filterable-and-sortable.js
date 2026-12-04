import { inject as service } from '@ember/service';
import Controller from '@ember/controller';
import { action } from '@ember/object';
import { tracked } from '@glimmer/tracking';
import { firstObject } from 'amber-ui/utils/array';

export default class FilterableAndSortableController extends Controller {
  @service router;
  @tracked sortedAttribute = null;
  @tracked sortedAscending = true;

  @tracked search = '';

  sortableAttributes = [];

  get sort() {
    if (this.sortedAscending) {
      return this.sortedAttribute;
    }

    return `-${this.sortedAttribute}`;
  }

  set sort(value) {
    if (typeof value !== 'undefined') {
      if (value.startsWith('-')) {
        this.sortedAscending = false;
        this.sortedAttribute = value.substring(1);
      } else {
        this.sortedAscending = true;
        this.sortedAttribute = value;
      }
    }
  }

  @action
  setSearch(value) {
    this.search = value;
  }

  @action
  setSortedAttribute(value) {
    this.sortedAttribute = value;
  }

  @action
  setSortedAscending(value) {
    this.sortedAscending = value;
  }

  @action
  selectFirstItem() {
    if (this.routeOnEnter && this.model.length > 0) {
      const routeOnEnterParam = this.routeOnEnterParam || 'id';
      this.router.transitionTo(
        this.routeOnEnter,
        firstObject(this.model)[routeOnEnterParam]
      );
    }
  }
}
