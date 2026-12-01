import { Model, belongsTo } from 'miragejs';

export default Model.extend({
  thread: belongsTo('forum-thread'),
  author: belongsTo('user'),
});
