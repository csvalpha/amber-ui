import Controller from '@ember/controller';
import { action } from '@ember/object';
import { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';

export default class UserArchiveController extends Controller {
  @service router;
  @service fetch;
  @service flashNotice;

  @tracked errorMessage = null;
  @tracked isArchiving = false;

  @action
  async archive() {
    this.errorMessage = null;
    this.isArchiving = true;
    try {
      const response = await this.fetch.post(`/users/${this.model.id}/archive`);
      if (response.ok) {
        this.model.unloadRecord();
        this.flashNotice.sendSuccess('Gebruiker wordt gearchiveerd.');
        this.router.replaceWith('users');
      } else if (response.status === 403) {
        this.errorMessage = 'Je mag deze gebruiker niet archiveren.';
      } else {
        this.errorMessage = 'Er is wat fout gegaan bij het archiveren.';
      }
    } finally {
      this.isArchiving = false;
    }
  }

  @action
  cancel() {
    this.router.transitionTo('users.user', this.model);
  }
}
