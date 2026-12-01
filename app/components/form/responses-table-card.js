import Component from '@ember/component';
import { action } from '@ember/object';
import { inject as service } from '@ember/service';

const FormResponsesTableCardComponent = Component.extend({
  session: service('session'),
  flashNotice: service('flash-notice'),
  copyUsernames: action(async function () {
    const responses = await this.form.responses;
    let usernames = responses.map((response) => response.get('user.username'));
    if (!this.form.currentUserResponseCompleted) {
      usernames = usernames.filter(
        (name) => name !== this.session.currentUser.username
      );
    }
    try {
      await navigator.clipboard.writeText(usernames.join('\n'));
      this.flashNotice.sendSuccess('Gebruikersnamen gekopieerd!');
    } catch {
      this.flashNotice.sendError('Kopiëren van gebruikersnamen mislukt.');
    }
  }),
});

FormResponsesTableCardComponent.reopenClass({
  positionalParams: ['form'],
});

export default FormResponsesTableCardComponent;
