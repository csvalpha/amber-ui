import { Ability } from 'ember-can';
import { inject as service } from '@ember/service';

export default class MailModeration extends Ability {
  @service session;

  get canShow() {
    return this.session.isAuthenticated;
  }

  get canAccept() {
    return this.session.isAuthenticated;
  }

  get canReject() {
    return this.session.isAuthenticated;
  }

  get canDestroy() {
    return this.session.isAuthenticated;
  }
}
