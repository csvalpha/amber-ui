import { Ability } from 'ember-can';
import { service } from '@ember/service';

export default class GroupsPermission extends Ability {
  @service session;

  get canCreate() {
    return this.session.hasPermission('groups-permissions.create');
  }
}
