import { Model, hasMany } from 'miragejs';

export default Model.extend({
  threads: hasMany('forum-thread'),
});
