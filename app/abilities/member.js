import { Ability } from 'ember-can';
import { service } from '@ember/service';

export default class Member extends Ability {
  @service session;

  get canShow() {
    return this.session.isAuthenticated;
  }
}
