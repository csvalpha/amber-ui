import { Ability } from 'ember-can';
import { service } from '@ember/service';

export default class Group extends Ability {
  @service session;

  get canEdit() {
    const group = this.model;
    return (
      this.session.hasPermission('group.update') ||
      (group.get('name') !== 'Leden' && this.isGroupMember(group))
    );
  }

  get canExport() {
    return this.canEdit;
  }

  get canCreate() {
    return this.session.hasPermission('group.create');
  }

  get canShow() {
    return this.session.hasPermission('group.read');
  }

  // Protected fields are those fields which cannot be updated by members of group but only by members with permissions
  get canEditProtectedFields() {
    return this.session.hasPermission('group.update');
  }

  // Uses the memberships of the user, not those of the group: the API refuses
  // the latter (403) to users without membership.read
  isGroupMember(group) {
    const { currentUser } = this.session;
    return (
      currentUser != null &&
      currentUser.currentMemberships.some(
        (membership) => membership.group.get('id') === group.get('id')
      )
    );
  }
}
