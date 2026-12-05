import Component from '@glimmer/component';
import { action } from '@ember/object';

export default class PermissionsTableItemComponent extends Component {
  get hasPermission() {
    return this.args.modelPermissions.includes(this.args.permission);
  }

  get hasInheritedPermission() {
    return (this.args.inheritedPermissions ?? []).includes(
      this.args.permission
    );
  }

  @action
  togglePermission(event) {
    const { modelPermissions, permission } = this.args;
    if (event.target.checked && !modelPermissions.includes(permission)) {
      modelPermissions.push(permission);
    } else if (!event.target.checked && modelPermissions.includes(permission)) {
      modelPermissions.splice(modelPermissions.indexOf(permission), 1);
    }
  }
}
