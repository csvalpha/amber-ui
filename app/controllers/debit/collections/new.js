import EditController from 'amber-ui/controllers/application/edit';
import { action } from '@ember/object';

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

  @action
  fileLoaded(file) {
    const collection = this.model;
    collection.importFile = file.data;
  }
}
