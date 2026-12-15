import Model, { belongsTo, attr } from '@ember-data/model';
import { htmlSafe } from '@ember/template';

export default class PhotoTag extends Model {
  // Properties
  @attr x;
  @attr y;
  @attr('date') updatedAt;
  @attr('date') createdAt;

  // Relations
  @belongsTo('user', { async: true, inverse: 'createdPhotoTags' }) author;
  @belongsTo('user', { async: true, inverse: 'photoTags' }) taggedUser;
  @belongsTo('photo', { async: true, inverse: 'tags' }) photo;

  get tagStyle() {
    // Safe to bind: parseFloat leaves only numbers
    return htmlSafe(
      `left: ${parseFloat(this.x)}%; top: ${parseFloat(this.y)}%;`
    );
  }
}
