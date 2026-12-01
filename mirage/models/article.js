import { Model, belongsTo, hasMany } from 'miragejs';

export default Model.extend({
  author: belongsTo('user'),
  group: belongsTo(),
  comments: hasMany('article-comment'),
});
