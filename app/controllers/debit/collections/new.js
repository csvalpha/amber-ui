import EditController from 'amber-ui/controllers/application/edit';
import { action } from '@ember/object';
import { tracked } from '@glimmer/tracking';

export default class CollectionsNewController extends EditController {
  successMessage = 'Incasso aangemaakt!';
  cancelMessage = 'Incasso aanmaken geannuleerd.';
  successTransitionTarget = 'debit.collections.collection';
  cancelTransitionTarget = 'debit.collections';
  cancelTransitionModel = null;

  validMimetypes = [
    'text/csv',
    'application/vnd.oasis.opendocument.spreadsheet',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel.sheet.macroenabled.12',
  ];

  validExtensions = ['csv', 'ods', 'xlsx', 'xlsm'];

  // Set by the route: the carry-out lines of previous collections that are not collected yet
  @tracked outstanding = null;

  // Per member what the new collection takes over. The carry-out lines are negative, so the amount is the opposite.
  get outstandingRows() {
    const rows = new Map();
    (this.outstanding ?? []).forEach((transaction) => {
      const userId = transaction.belongsTo('user').id();
      const row = rows.get(userId) ?? { user: transaction.user, amount: 0 };
      row.amount -= Number(transaction.amount);
      rows.set(userId, row);
    });
    return [...rows.values()];
  }

  get outstandingTotal() {
    return this.outstandingRows.reduce((total, row) => total + row.amount, 0);
  }

  @action
  fileLoaded(file) {
    const collection = this.model;
    collection.importFile = file.data;
  }
}
