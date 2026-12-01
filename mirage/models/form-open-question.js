import { Model, belongsTo, hasMany } from 'miragejs';

export default Model.extend({
  form: belongsTo('form-form'),
  answers: hasMany('form-open-question-answer'),
});
