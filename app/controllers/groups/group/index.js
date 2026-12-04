import GroupMembershipsController from 'amber-ui/controllers/application/group-memberships';
import { action } from '@ember/object';
import { tracked } from '@glimmer/tracking';
import { firstObject } from 'amber-ui/utils/array';

export default class GroupIndexController extends GroupMembershipsController {
  @tracked sortedAttribute = 'user.firstName';
  filterableAttributes = ['user.username', 'user.fullName', 'function'];
  sortableAttributes = [
    {
      value: 'user.firstName',
      label: 'Voornaam',
    },
    {
      value: 'user.lastName',
      label: 'Achternaam',
    },
    {
      value: 'startDate',
      label: 'Lid sinds',
    },
  ];

  @action
  selectFirstItem() {
    if (this.filteredModels.length > 0) {
      this.router.transitionTo(
        'users.user',
        firstObject(this.filteredModels).user.get('id')
      );
    }
  }
}
