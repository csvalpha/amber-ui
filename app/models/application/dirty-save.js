import Model from '@ember-data/model';

export default class DirtySaveModel extends Model {
  // Always returns a promise for the model, so callers can chain on it whether
  // or not anything had to be saved
  saveIfDirty() {
    if (this.hasDirtyAttributes) {
      return this.save();
    }

    return Promise.resolve(this);
  }
}
