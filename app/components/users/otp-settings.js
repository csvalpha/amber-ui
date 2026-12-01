import Component from '@glimmer/component';
import { action, set } from '@ember/object';
import { inject as service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { isInvalidResponse } from 'ember-fetch/errors';

export default class UsersOtpSettingsComponent extends Component {
  @service fetch;
  @service flashNotice;

  @tracked otpErrorMessage = null;
  @tracked otpKey = null;
  @tracked verificationCode = null;

  @action
  async disableOTP() {
    this.otpErrorMessage = null;

    const userId = this.args.model.id;
    const response = await this.fetch.patch(`/users/${userId}`, {
      /* eslint-disable camelcase */
      body: {
        data: {
          attributes: {
            otp_required: false,
          },
          id: userId,
          type: 'users',
        },
      },
      /* eslint-enable camelcase */
    });

    if (response.ok) {
      this.flashNotice.sendWarning('Two-factor authenticatie gedeactiveerd!');
      set(this.args.model, 'otpRequired', false);
    } else if (isInvalidResponse(response)) {
      const json = await response.json();
      this.otpErrorMessage = json.errors ? json.errors[0].detail : response;
    }
  }

  @action
  async generateOTP() {
    this.otpErrorMessage = null;
    this.otpKey = null;

    const response = await this.fetch.post(
      `/users/${this.args.model.id}/generate_otp_secret`
    );
    const json = await response.json();

    if (response.ok) {
      this.otpKey = json.otp_code;
    } else if (isInvalidResponse(response)) {
      this.otpErrorMessage = json.errors ? json.errors[0].detail : response;
    }
  }

  @action
  async confirmOTP(event) {
    event.preventDefault();
    this.otpErrorMessage = null;

    const response = await this.fetch.post(
      `/users/${this.args.model.id}/activate_otp`,
      {
        body: {
          // eslint-disable-next-line camelcase
          one_time_password: this.verificationCode,
        },
      }
    );

    if (response.ok) {
      set(this.args.model, 'otpRequired', true);
      this.verificationCode = null;
      this.flashNotice.sendSuccess('Two-factor authenticatie geactiveerd!');
    } else if (isInvalidResponse(response)) {
      this.otpErrorMessage = 'Deze authenticatiecode is niet geldig';
    }
  }
}
