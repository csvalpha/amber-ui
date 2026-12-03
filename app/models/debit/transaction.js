import Model, { belongsTo, attr } from '@ember-data/model';

export default class Transaction extends Model {
  @attr description;
  @attr('number') amount;
  @attr('date') createdAt;
  @attr('date') updatedAt;

  // Relationships
  @belongsTo('user', { async: true, inverse: null }) user;
  @belongsTo('debit/collection', { async: true, inverse: 'transactions' })
  collection;

  @belongsTo('declaration', { async: true, inverse: 'transactions' })
  declaration;

  // Declaration settlements are stored as negative amounts
  get absoluteAmount() {
    return Math.abs(this.amount);
  }
}
