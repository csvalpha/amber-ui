import Component from '@glimmer/component';
import { inject as service } from '@ember/service';
import { tracked } from '@glimmer/tracking';

export default class PermissionsTableComponent extends Component {
  @service store;

  @tracked permissions = [];

  constructor() {
    super(...arguments);
    this.loadPermissions();
  }

  async loadPermissions() {
    const permissions = await this.store.findAll('permission');
    if (!this.isDestroying && !this.isDestroyed) {
      this.permissions = permissions;
    }
  }

  get groupedPermissions() {
    const groups = [];
    this.permissions.forEach((permission) => {
      const model = permission.get('model');
      let group = groups.find((modelGroup) => modelGroup.model === model);
      if (!group) {
        group = { model, permissions: [] };
        groups.push(group);
      }

      group.permissions.push(permission);
    });

    return groups;
  }
}
