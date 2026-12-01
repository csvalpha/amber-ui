import { Model, hasMany, belongsTo } from 'miragejs';

export default Model.extend({
  author: belongsTo('user'),
  transactions: hasMany('debit/transaction'),
});
