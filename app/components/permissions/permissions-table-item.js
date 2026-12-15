import Component from '@glimmer/component';
import { action } from '@ember/object';

export default class PermissionsTableItemComponent extends Component {
  // The permissions are async hasMany relations: use their loaded content
  get modelPermissions() {
    const permissions = this.args.modelPermissions;
    return permissions?.content ?? permissions ?? [];
  }

  get inheritedPermissions() {
    const permissions = this.args.inheritedPermissions;
    return permissions?.content ?? permissions ?? [];
  }

  get hasPermission() {
    return this.modelPermissions.includes(this.args.permission);
  }

  get hasInheritedPermission() {
    return this.inheritedPermissions.includes(this.args.permission);
  }

  @action
  togglePermission(event) {
    const { modelPermissions } = this;
    const { permission } = this.args;
    if (event.target.checked && !modelPermissions.includes(permission)) {
      modelPermissions.push(permission);
    } else if (!event.target.checked && modelPermissions.includes(permission)) {
      modelPermissions.splice(modelPermissions.indexOf(permission), 1);
    }
  }
}
