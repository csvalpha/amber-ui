import { Model, belongsTo } from 'miragejs';

export default Model.extend({
  question: belongsTo('form-open-question'),
  response: belongsTo('form-response'),
});
