import { Model, hasMany } from 'miragejs';

export default Model.extend({
  openQuestions: hasMany('form-open-question'),
  closedQuestions: hasMany('form-closed-question'),
});
