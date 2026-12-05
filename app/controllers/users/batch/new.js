import NewController from 'amber-ui/controllers/application/new';
import { action } from '@ember/object';
import { isInvalidResponse } from 'ember-fetch/errors';
import { inject as service } from '@ember/service';
import { tracked } from '@glimmer/tracking';

export default class BatchNewController extends NewController {
  @service store;
  @service fetch;

  @tracked importFile = null;
  @tracked addToGroup = null;
  @tracked reviewing = false;
  @tracked newUsers = [];
  @tracked importErrors = [];
  @tracked properties = [];

  successMessage = 'Gebruikers aanmaken gelukt!';
  cancelMessage = 'Gebruikers aanmaken geannuleerd.';
  cancelTransitionTarget = 'users';
  successTransitionTarget = 'users';
  successTransitionModel = null;

  validMimetypes = [
    'text/csv',
    'application/vnd.oasis.opendocument.spreadsheet',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel.sheet.macroenabled.12',
  ];

  validExtensions = ['csv', 'ods', 'xlsx', 'xlsm'];

  get groups() {
    return this.store.findAll('group');
  }

  @action
  fileLoaded(file) {
    this.newUsers = [];
    this.importErrors = [];
    this.importFile = file.data;
  }

  @action
  async uploadFile() {
    const groupId = this.addToGroup ? this.addToGroup.id : null;
    let response = await this.fetch.post('/users/batch_import', {
      body: { file: this.importFile, group: groupId },
    });
    const json = await response.json();

    if (response.ok) {
      this.newUsers = [];
      this.importErrors = [];

      JSON.parse(json.users).forEach((jsonObject) => {
        this.properties = Object.keys(jsonObject);
        this.newUsers = [...this.newUsers, jsonObject];
      });

      if (json.errors && json.errors.user) {
        json.errors.user.forEach((jsonObject) => {
          this.importErrors = [...this.importErrors, jsonObject];
        });
      }
    } else if (isInvalidResponse(response)) {
      this.newUsers = [];
      this.importErrors = [];

      if (json.errors && json.errors.header) {
        json.errors.header.forEach((jsonObject) => {
          this.importErrors = [...this.importErrors, jsonObject];
        });
      }
    }
  }

  @action
  async confirmUpload() {
    const groupId = this.addToGroup ? this.addToGroup.id : null;

    const response = await this.fetch.post('/users/batch_import', {
      /* eslint-disable camelcase */
      body: {
        file: this.importFile,
        group: groupId,
        live_run: true,
      },
      /* eslint-enable camelcase */
    });

    if (response.ok) {
      this.flashNotice.sendSuccess('Gebruikers opgeslagen');
      this.router.transitionTo('users');
    } else {
      this.flashNotice.sendError('Gebruikers niet opgeslagen');
      this.router.transitionTo('users.batch.new');
    }
  }
}
