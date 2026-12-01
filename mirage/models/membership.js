import { Model, belongsTo } from 'miragejs';

export default Model.extend({
  group: belongsTo(),
  user: belongsTo(),
});
