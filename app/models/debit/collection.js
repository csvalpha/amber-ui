import Model, { attr, belongsTo, hasMany } from '@ember-data/model';

export default class Collection extends Model {
  @attr name;
  @attr('date-only') date;
  @attr importFile;
  @attr('date') finalizedAt;
  // Read only preview: [{ declaration_id, user_id, description, amount }]
  @attr pendingDeclarationCredits;
  // What a member pays at most on this collection (at most 200), the rest carries over to the next one
  @attr('number') maxUserAmount;
  // Read only and only for the treasurer, computed by the API like the SEPA files
  @attr('number') importTotal;
  @attr('number') cappedTotal;
  @attr('number') carryOverTotal;
  @attr('number') sepaFileCount;
  @attr('date') createdAt;
  @attr('date') updatedAt;

  // Relationships
  @hasMany('debit/transaction', { async: true, inverse: 'collection' })
  transactions;

  @belongsTo('user', { async: true, inverse: null }) author;

  get isFinalized() {
    return Boolean(this.finalizedAt);
  }

  // Waits for every changed transaction, so the page shown next has the saved (numeric) amounts
  async saveWithTransactions() {
    const response = await this.save();
    const transactions = await response.transactions;
    const results = await Promise.allSettled(
      [...transactions]
        .filter((transaction) => transaction.hasDirtyAttributes)
        .map((transaction) => transaction.save())
    );
    const failedTransactions = results.filter(
      (result) => result.status === 'rejected'
    ).length;
    if (failedTransactions) {
      const prefix = failedTransactions > 1 ? 'zijn' : 'is';
      throw new Error(
        `Er ${prefix} ${failedTransactions} transacties niet juist opgeslagen`
      );
    }
  }
}
