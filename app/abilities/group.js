import { isNone } from '@ember/utils';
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

  // The members of a committee download its declarations for the final calculation
  get canDownloadDeclarations() {
    const group = this.model;
    return (
      this.session.hasPermission('declaration.read') ||
      (group.get('declarationsAllowed') && this.isGroupMember(group))
    );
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

  isGroupMember(group) {
    const { currentUser } = this.session;
    return (
      !isNone(currentUser) &&
      (group.get('memberships').content ?? [])
        .filter((membership) => membership.userIsCurrentlyMember)
        .map((membership) => membership.get('user.id'))
        .includes(currentUser.get('id'))
    );
  }
}
