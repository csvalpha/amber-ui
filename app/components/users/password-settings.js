import Component from '@glimmer/component';
import { action } from '@ember/object';
import { inject as service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { isInvalidResponse } from 'ember-fetch/errors';

export default class UsersPasswordSettingsComponent extends Component {
  @service fetch;
  @service flashNotice;
  @service router;

  @tracked passwordErrorMessage = null;
  @tracked oldPassword = '';
  @tracked password = '';
  @tracked passwordConfirmation = '';

  get isSaveButtonDisabled() {
    return (
      this.password.length < 12 || this.password !== this.passwordConfirmation
    );
  }

  @action
  async changePassword(event) {
    event.preventDefault();
    this.passwordErrorMessage = null;
    const userId = this.args.model.id;
    const response = await this.fetch.fetch(`/users/${userId}`, {
      /* eslint-disable camelcase */
      body: JSON.stringify({
        data: {
          id: userId,
          type: 'users',
          attributes: {
            password: this.password,
            old_password: this.oldPassword,
          },
        },
      }),
      /* eslint-enable camelcase */
      headers: {
        Accept: 'application/vnd.api+json',
        'Content-Type': 'application/vnd.api+json',
      },
      method: 'PATCH',
    });

    if (response.ok) {
      this.oldPassword = '';
      this.password = '';
      this.passwordConfirmation = '';
      this.flashNotice.sendSuccess('Wachtwoord succesvol aangepast!');
      this.router.transitionTo('users.user.edit.security', userId);
    } else if (isInvalidResponse(response)) {
      const json = await response.json();
      this.passwordErrorMessage = json.errors
        ? json.errors[0].detail
        : response;
    }
  }
}
