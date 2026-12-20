import { service } from '@ember/service';
import { htmlSafe } from '@ember/template';
import Model, { hasMany, attr } from '@ember-data/model';
import { isEmpty } from '@ember/utils';
import moment from 'moment';
import { AvatarThumbFallback, AvatarFallback } from 'amber-ui/constants';
import { compare } from '@ember/utils';

const htmlEscapes = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '`': '&#x60;',
  '=': '&#x3D;',
};

// Escapes a name part before it goes into the htmlSafe full name below.
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"'`=]/g, (char) => htmlEscapes[char]);
}

export default class User extends Model {
  @service session;

  // General properties
  @attr firstName;
  @attr lastNamePrefix;
  @attr lastName;
  @attr nickname;
  @attr('date-only') birthday;
  @attr address;
  @attr postcode;
  @attr city;
  @attr phoneNumber;
  @attr email;
  @attr username;
  @attr study;

  // Preferences / settings
  @attr foodPreferences;
  @attr vegetarian;
  @attr trailerDriversLicense;
  @attr('date-only') startStudy;

  // Restricted Settings
  @attr emergencyContact;
  @attr emergencyNumber;
  @attr almanakSubscriptionPreference;
  @attr digtusSubscriptionPreference;

  // Privacy settings
  @attr picturePublicationPreference;
  @attr ifesDataSharingPreference;
  @attr allowTomatoSharing;
  @attr infoInAlmanak;
  @attr userDetailsSharingPreference;

  // Security properties
  @attr otpRequired;
  @attr icalSecretKey;
  @attr icalCategories;
  @attr password;

  // Technical properties
  @attr loginEnabled;
  @attr('date') activatedAt;
  @attr('date') createdAt;
  @attr('date') updatedAt;
  @attr sidekiqAccess;
  @attr setupComplete;
  // What was above the cap of a previous collection and is not collected yet (only for yourself and the treasurer)
  @attr('number') outstandingAmount;

  // Avatar
  @attr avatar;
  @attr avatarUrl;
  @attr avatarThumbUrl;

  // Relations
  @hasMany('permission', { async: true, inverse: null }) permissions;
  @hasMany('permission', { async: true, inverse: null }) userPermissions;
  @hasMany('membership', { async: true, inverse: 'user' }) memberships;
  @hasMany('group', { async: true, inverse: null }) groups;
  @hasMany('debit/mandate', { async: true, inverse: 'user' }) mandates;
  @hasMany('mail-alias', { async: true, inverse: 'user' }) mailAliases;
  @hasMany('mail-alias', { async: true, inverse: null }) groupMailAliases;
  @hasMany('photo-tag', { async: true, inverse: 'author' }) createdPhotoTags;
  @hasMany('photo-tag', { async: true, inverse: 'taggedUser' }) photoTags;
  // The photos the user is tagged in, so not the inverse of photo.uploader
  @hasMany('photo', { async: true, inverse: null }) photos;

  // Computed properties
  get fullName() {
    if (this.lastNamePrefix === null) {
      return `${this.firstName} ${this.lastName}`;
    }

    return `${this.firstName} ${this.lastNamePrefix} ${this.lastName}`;
  }

  get fullNickname() {
    if (this.lastNamePrefix === null) {
      return `${this.nickname} ${this.lastName}`;
    }

    return `${this.nickname} ${this.lastNamePrefix} ${this.lastName}`;
  }

  get fullNameWithNickname() {
    return this._fullNameWithNickname();
  }

  get fullNameWithNicknameMd() {
    return this._fullNameWithNickname(true);
  }

  _fullNameWithNickname(markdown = false) {
    let name = escapeHtml(this.firstName);

    if (this.nickname !== null) {
      if (markdown) name += ` *${escapeHtml(this.nickname)}*`;
      else name += ` <i>${escapeHtml(this.nickname)}</i>`;
    }

    if (this.lastNamePrefix !== null) {
      name += ` ${escapeHtml(this.lastNamePrefix)}`;
    }

    return htmlSafe(`${name} ${escapeHtml(this.lastName)}`);
  }

  get age() {
    return moment().diff(this.birthday, 'years');
  }

  get upcomingBirthdayAge() {
    return this.age + 1;
  }

  get upcomingBirthdayDate() {
    return moment(this.birthday)
      .add(this.upcomingBirthdayAge, 'years')
      .toDate();
  }

  get hasBirthdayToday() {
    const birthdayDate = moment(this.birthday);

    const monthIsTheSame = moment().month() === birthdayDate.month();
    const dayOfMonthIsTheSame = moment().date() === birthdayDate.date();

    return monthIsTheSame && dayOfMonthIsTheSame;
  }

  hasPermission(name) {
    return (
      this.permissions.content?.some(
        (permission) => permission.name === name
      ) ?? false
    );
  }

  get isCurrentUser() {
    return this.session.currentUser.id === this.id;
  }

  get currentMemberships() {
    // memberships is an async relationship: a PromiseManyArray, which no longer
    // has array methods such as filter. Use its loaded content; reading it also
    // starts loading the memberships, and this getter updates once they load.
    const memberships = this.memberships.content ?? [];
    return memberships.filter((membership) =>
      membership.get('userIsCurrentlyMember')
    );
  }

  get avatarUrlOrDefault() {
    return this.avatarUrl || AvatarFallback;
  }

  get avatarThumbUrlOrDefault() {
    return this.avatarThumbUrl || AvatarThumbFallback;
  }

  get sortedPhotos() {
    return this.photos.content?.toSorted(
      (a, b) =>
        compare(a.exifDateTimeOriginal, b.exifDateTimeOriginal) ||
        compare(a.createdAt, b.createdAt)
    );
  }

  // Methods
  setNullIfEmptyString(property) {
    const value = this[property];
    if (value !== undefined && value !== null && isEmpty(value.trim())) {
      this[property] = null;
    }
  }

  save(...args) {
    this.setNullIfEmptyString('lastNamePrefix');
    this.setNullIfEmptyString('foodPreferences');
    return super.save(...args);
  }
}
