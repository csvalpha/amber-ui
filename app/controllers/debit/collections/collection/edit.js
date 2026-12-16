import EditController from 'amber-ui/controllers/application/edit';
import { action } from '@ember/object';
import { service } from '@ember/service';

export default class CollectionEditController extends EditController {
  @service store;

  successMessage = 'Incasso aangepast!';
  cancelMessage = 'Incasso aanpassen geannuleerd.';
  successTransitionTarget = 'debit.collections.collection';

  get users() {
    return this.store.findAll('user');
  }

  @action
  async addUser(user) {
    const transactions = await this.model.transactions;
    transactions.push(this.store.createRecord('debit/transaction', { user }));
  }

  @action
  removeTransaction(transaction) {
    // note: this deletion only persists when calling .save() on the transaction,
    // or by calling something like saveWithTransactions() on the collection.
    // TLDR: deleteRecord is not the same as destroyRecord
    transaction.deleteRecord();
  }

  @action
  // The form calls this through the prevent-default helper, which already prevents the page reload
  async submit() {
    this.errorMessage = null;
    try {
      await this.model.saveWithTransactions();
      this.modelSaveUtil.onSuccess();
    } catch (error) {
      this.modelSaveUtil.onError(error);
    }
  }
}
