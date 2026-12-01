import { Ability } from 'ember-can';
import { inject as service } from '@ember/service';

export default class Book extends Ability {
  @service session;

  get canCreate() {
    return this.session.hasPermission('book.create');
  }

  get canShow() {
    return this.session.hasPermission('book.read');
  }

  get canDestroy() {
    return this.session.hasPermission('book.destroy');
  }

  get canEdit() {
    return this.session.hasPermission('book.update');
  }
}
