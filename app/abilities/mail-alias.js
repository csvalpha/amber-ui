import { Ability } from 'ember-can';
import { inject as service } from '@ember/service';

export default class MailAlias extends Ability {
  @service session;

  get canShow() {
    return this.session.hasPermission('mail-alias.read');
  }

  get canEdit() {
    return this.session.hasPermission('mail-alias.update');
  }

  get canCreate() {
    return this.session.hasPermission('mail-alias.create');
  }

  get canDestroy() {
    return this.session.hasPermission('mail-alias.destroy');
  }
}
