import Component from '@glimmer/component';
import { inject as service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { action } from '@ember/object';
import { next } from '@ember/runloop';
import { htmlSafe } from '@ember/template';

export default class PhotoTags extends Component {
  @service store;
  @service flashNotice;
  @tracked newTagX;
  @tracked newTagY;
  @tracked selectApi;
  @tracked showTags = false;
  @tracked includeOldMembers = false;
  @tracked users = [];
  usersLoadedFor = null;

  // Returns true when the users for the current choice are loaded
  async fetchUsers() {
    const includeOldMembers = this.includeOldMembers;
    if (this.usersLoadedFor === includeOldMembers) return true;

    this.users = [];
    this.usersLoadedFor = null;
    try {
      const users = includeOldMembers
        ? await this.store.findAll('user')
        : await this.store.query('user', { filter: { group: 'Leden' } });
      // Ignore the result when the checkbox was toggled during the request
      if (includeOldMembers !== this.includeOldMembers) return false;
      this.users = users;
      this.usersLoadedFor = includeOldMembers;
      return true;
    } catch (e) {
      if (includeOldMembers === this.includeOldMembers) {
        this.flashNotice.sendError('Gebruikers laden mislukt.');
      }
      return false;
    }
  }

  @action
  toggleShowTags() {
    this.showTags = !this.showTags;
  }

  @action
  async toggleIncludeOldMembers(e) {
    this.includeOldMembers = e.target.checked;
    if (await this.fetchUsers()) this.selectApi?.actions.open();
  }

  @action
  async addTag(e) {
    if (e.target.tagName.toLowerCase() != 'img' || this.newTagX || this.newTagY)
      return;
    e.stopPropagation();
    let x = (e.offsetX / e.target.width) * 100;
    let y = (e.offsetY / e.target.height) * 100;
    this.newTagX = x;
    this.newTagY = y;
    if (!(await this.fetchUsers())) return;
    next(this, () => {
      this.selectApi?.actions.open();
    });
  }

  @action
  addCloseAddTagListener() {
    this.closeAddTagListener = (e) => {
      let element = e.target;
      if (
        element.closest('.ember-power-select-dropdown') !== null ||
        element.closest('.photo-tag--new') !== null
      )
        return;
      e.stopPropagation();
      this.newTagX = null;
      this.newTagY = null;
    };

    document.addEventListener('click', this.closeAddTagListener);
  }

  @action
  removeCloseAddTagListener() {
    document.removeEventListener('click', this.closeAddTagListener);
  }

  @action
  async storeTag(taggedUser) {
    let photo = this.args.model;
    let photoTag = this.store.createRecord('photo-tag', {
      photo,
      taggedUser,
      x: this.newTagX,
      y: this.newTagY,
    });
    this.newTagX = null;
    this.newTagY = null;

    try {
      await photoTag.save();
      this.flashNotice.sendSuccess('Tag opgeslagen!');
      photo.reload();
      this.showTags = true;
    } catch (e) {
      this.flashNotice.sendError(
        'Tag opslaan mislukt. Is deze gebruiker al getagged?'
      );
      photoTag.deleteRecord();
    }
  }

  @action
  async deleteTag(tag) {
    try {
      tag.deleteRecord();
      await tag.save();
      this.flashNotice.sendSuccess('Tag verwijderd!');
      this.args.model.reload();
    } catch (e) {
      this.flashNotice.sendError('Tag verwijderen mislukt.');
      tag.rollbackAttributes();
    }
  }

  @action
  openUserSelect(userSelect) {
    this.selectApi = userSelect;
  }

  get newTagStyle() {
    if (!this.newTagX || !this.newTagY) return null;
    return htmlSafe(
      `left: ${parseFloat(this.newTagX)}%; top: ${parseFloat(this.newTagY)}%;`
    );
  }
}
