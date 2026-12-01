import Component from '@glimmer/component';
import { action } from '@ember/object';
import { inject as service } from '@ember/service';
import { tracked } from '@glimmer/tracking';

export default class FormResponsesTableCardComponent extends Component {
  @service session;
  @service flashNotice;

  @tracked showAllergyInfo = false;

  @action
  async copyUsernames() {
    const { form } = this.args;
    const responses = await form.responses;
    let usernames = responses.map((response) => response.get('user.username'));
    if (!form.currentUserResponseCompleted) {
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
  }
}
