import { Ability } from 'ember-can';
import { inject as service } from '@ember/service';

export default class NameTrainer extends Ability {
  @service session;

  get canShow() {
    return this.session.hasPermission('membership.read');
  }
}
