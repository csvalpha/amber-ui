import Model, { belongsTo, attr } from '@ember-data/model';

export default class MailAlias extends Model {
  // Properties
  @attr email;
  @attr moderationType;
  @attr description;
  @attr({ defaultValue: false }) smtpEnabled;
  @attr('date') lastReceivedAt;

  // Relations
  @belongsTo('user', { async: true, inverse: 'mailAliases' }) user;
  @belongsTo('group', { async: true, inverse: 'mailAliases' }) group;
  @belongsTo('group', { async: true, inverse: 'moderatorForMailAliases' })
  moderatorGroup;
}
