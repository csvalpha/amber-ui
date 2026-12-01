import { Ability } from 'ember-can';
import { inject as service } from '@ember/service';

export default class Membership extends Ability {
  @service session;

  get canCreate() {
    return this.session.hasPermission('membership.create');
  }

  get canShow() {
    return this.session.hasPermission('membership.read');
  }

  get canUpdate() {
    return this.session.hasPermission('membership.update');
  }

  get canDestroy() {
    return this.session.hasPermission('membership.destroy') || this.model.isNew;
  }
}
