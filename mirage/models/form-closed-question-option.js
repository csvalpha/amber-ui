import { Model, belongsTo, hasMany } from 'miragejs';

export default Model.extend({
  question: belongsTo('form-closed-question'),
  answers: hasMany('form-closed-question-answer'),
});
