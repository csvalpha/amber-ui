import Component from '@glimmer/component';
import { action } from '@ember/object';
import { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';

export default class DeclarationFormComponent extends Component {
  @service store;

  @tracked receiptMissing;
  @tracked receiptFileName = null;
  // The committees a declaration can be for
  @tracked groups = [];

  validMimetypes = 'image/jpeg,image/png,application/pdf';
  validExtensions = ['jpg', 'jpeg', 'png', 'pdf'];

  constructor() {
    super(...arguments);
    const { model } = this.args;
    this.receiptMissing =
      Boolean(model.missingReceiptReason) && !model.hasReceipt;
    this.loadGroups();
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
