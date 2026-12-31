import Model, { hasMany, belongsTo, attr } from '@ember-data/model';

const exif = [
  'Make',
  'Model',
  'DateTimeOriginal',
  'ExposureTime',
  'ApertureValue',
  'IsoSpeedRatings',
  'Copyright',
  'LensModel',
  'FocalLength',
];

export default class Photo extends Model {
  // Properties
  @attr imageUrl;
  @attr imageThumbUrl;
  @attr imageMediumUrl;
  @attr amountOfComments;
  @attr amountOfTags;
  @attr('date') updatedAt;
  @attr('date') createdAt;

  @attr exifMake;
  @attr exifModel;
  @attr('date') exifDateTimeOriginal;
  @attr exifExposureTime;
  @attr exifApertureValue;
  @attr exifIsoSpeedRatings;
  @attr exifCopyright;
  @attr exifLensModel;
  @attr exifFocalLength;

  // Relations
  @belongsTo('photo-album', { async: true, inverse: 'photos' }) photoAlbum;
  @belongsTo('user', { async: true, inverse: null }) uploader;
  @hasMany('photo-comment', { async: true, inverse: 'photo' }) comments;
  @hasMany('photo-tag', { async: true, inverse: 'photo' }) tags;

  // Getters
  // For links: photo.photoAlbum would load the album of every photo
  get photoAlbumId() {
    return this.belongsTo('photoAlbum').id();
  }

  get hasExif() {
    return exif.filter((field) => this[`exif${field}`] !== null).length > 0;
  }
}
