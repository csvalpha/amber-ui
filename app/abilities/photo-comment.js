import { Ability } from 'ember-can';
import { inject as service } from '@ember/service';

export default class PhotoComment extends Ability {
  @service session;

  get canShow() {
    return this.session.hasPermission('photo-comment.read');
  }

  get canCreate() {
    return this.session.hasPermission('photo-comment.create');
  }

  get canDestroy() {
    return this.session.hasPermission('photo-comment.destroy');
  }
}
