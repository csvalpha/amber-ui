import { Ability } from 'ember-can';
import { inject as service } from '@ember/service';

export default class PermissionsUser extends Ability {
  @service session;

  get canShow() {
    return this.session.hasPermission('permissions-users.create');
  }

  get canCreate() {
    return this.session.hasPermission('permissions-users.create');
  }
}
