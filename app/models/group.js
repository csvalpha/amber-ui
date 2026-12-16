import Model, { hasMany, attr } from '@ember-data/model';

export default class Group extends Model {
  // Properties
  @attr name;
  @attr kind;
  @attr description;
  @attr descriptionCamofied;
  @attr('string') recognizedAtGma;
  @attr('string') rejectedAtGma;
  @attr('date') createdAt;
  @attr({ defaultValue: false }) administrative;
  // Whether the group can be chosen as the committee of a declaration
  @attr({ defaultValue: false }) declarationsAllowed;
  @attr avatar;
  @attr avatarUrl;
  @attr avatarThumbUrl;

  // Relations
  @hasMany('membership', { async: true, inverse: 'group' }) memberships;
  @hasMany('permission', { async: true, inverse: null }) permissions;
  @hasMany('article', { async: true, inverse: 'group' }) articles;
  @hasMany('mail-alias', { async: true, inverse: 'group' }) mailAliases;
  @hasMany('mail-alias', { async: true, inverse: 'moderatorGroup' })
  moderatorForMailAliases;

  // Getters
  get recognitionPeriod() {
    if (this.rejectedAtGma !== null) {
      return `${this.recognizedAtGma} - ${this.rejectedAtGma}`;
    }

    if (this.recognizedAtGma !== null) {
      return `${this.recognizedAtGma} - heden`;
    }

    return null;
  }

  get avatarUrlOrDefault() {
    return this.avatarUrl || '/images/fallback/group_avatar_default.png';
  }

  get avatarThumbUrlOrDefault() {
    return (
      this.avatarThumbUrl || '/images/fallback/group_avatar_thumb_default.png'
    );
  }

  // Methods
  rollbackAttributesAndMemberships() {
    this.memberships.forEach((membership) => {
      membership?.rollbackAttributes();
    });
    this.rollbackAttributes();
  }
}
