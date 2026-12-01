import { Model, belongsTo, hasMany } from 'miragejs';

export default Model.extend({
  form: belongsTo('form-form'),
  user: belongsTo(),
  openQuestionAnswers: hasMany('form-open-question-answer'),
  closedQuestionAnswers: hasMany('form-closed-question-answer'),
});
