import { Model, belongsTo } from 'miragejs';

export default Model.extend({
  user: belongsTo(),
  partner: belongsTo('person'),
});
