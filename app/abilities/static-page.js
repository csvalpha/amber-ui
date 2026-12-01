import { Ability } from 'ember-can';
import { inject as service } from '@ember/service';

export default class StaticPage extends Ability {
  @service session;

  get canCreate() {
    return this.session.hasPermission('static-page.create');
  }

  canShow = true;

  get canEdit() {
    return this.session.hasPermission('static-page.update');
  }

  get canDestroy() {
    return this.session.hasPermission('static-page.destroy');
  }
}
