import { Ability } from 'ember-can';
import { inject as service } from '@ember/service';

export default class Form extends Ability {
  @service session;

  get canShow() {
    return this.session.hasPermission('form/form.read');
  }
}
