import { Model, belongsTo } from 'miragejs';

export default Model.extend({
  option: belongsTo('form-closed-question-option'),
  response: belongsTo('form-response'),
});
