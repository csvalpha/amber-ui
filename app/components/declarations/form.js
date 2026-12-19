import Component from '@glimmer/component';
import { action } from '@ember/object';
import { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';

export default class DeclarationFormComponent extends Component {
  @service store;
  @service session;

  @tracked receiptMissing;
  @tracked receiptFileName = null;
  // The committees a declaration can be for
  @tracked groups = [];
  // The members the treasurer can declare for
  @tracked users = [];

  validMimetypes = 'image/jpeg,image/png,application/pdf';
  validExtensions = ['jpg', 'jpeg', 'png', 'pdf'];

  constructor() {
    super(...arguments);
    const { model } = this.args;
    this.receiptMissing =
      Boolean(model.missingReceiptReason) && !model.hasReceipt;
    this.loadGroups();
    if (this.canChooseUser) {
      this.loadUsers();
    }
  }

  // The treasurer can declare for another member, the member of a declaration never changes
  get canChooseUser() {
    return (
      this.args.model.isNew && this.session.hasPermission('declaration.update')
    );
  }

  // Without users (or when they can not be loaded) the declaration is for yourself
  async loadUsers() {
    try {
      // Only the name: the full users (with all their relationships) take seconds to load
      const users = await this.store.query('user', {
        sort: 'first_name',
        fields: { users: 'first_name,last_name_prefix,last_name' },
      });
      this.users = [...users];
    } catch {
      this.users = [];
    }
  }

  // Without committees (or when they can not be loaded) the select is hidden
  async loadGroups() {
    try {
      const groups = await this.store.query('group', {
        // eslint-disable-next-line camelcase -- API filter name
        filter: { declarations_allowed: true },
        sort: 'name',
      });
      this.groups = [...groups];
    } catch {
      this.groups = [];
    }
  }

  // A committee that no longer allows declarations stays visible, so it can still be removed
  get showGroups() {
    return this.groups.length > 0 || Boolean(this.args.model.group.content);
  }

  // Approving depends on it, so the API only allows changing it while the declaration is pending
  get canChangePaidByAlpha() {
    return this.args.model.isNew || this.args.model.isPending;
  }

  @action
  receiptLoaded(file) {
    // A file can finish loading after the user switched to "Ik heb geen bon"
    if (this.receiptMissing) {
      return;
    }
    this.args.model.receipt = file.data;
    this.args.model.missingReceiptReason = null;
    this.receiptFileName = file.name;
  }

  @action
  toggleReceiptMissing(event) {
    this.receiptMissing = event.target.checked;
    if (this.receiptMissing) {
      this.args.model.receipt = null;
      this.receiptFileName = null;
    } else {
      this.args.model.missingReceiptReason = null;
    }
  }
}
