import { Model, belongsTo, hasMany } from 'miragejs';

export default Model.extend({
  user: belongsTo(),
  photos: hasMany('photos'),
});
