import { Model, hasMany, belongsTo } from 'miragejs';

export default Model.extend({
  posts: hasMany('forum-post'),
  category: belongsTo('forum-category'),
  author: belongsTo('user'),
});
