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

  // Set by the route: the members who still owe something from a previous collection, null when they
  // could not be loaded
  @tracked outstanding = null;

  // Per member what the new collection takes over
  get outstandingRows() {
    return (this.outstanding ?? []).map((user) => ({
      user,
      amount: Number(user.outstandingAmount),
    }));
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
