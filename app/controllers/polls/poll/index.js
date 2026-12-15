import EmberObject, { action, computed } from '@ember/object';
import Controller from '@ember/controller';
import FormLoadOrCreateUtil from 'amber-ui/utils/form-load-or-create';
import { htmlSafe } from '@ember/template';
import { isNone } from '@ember/utils';
import { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { compare } from '@ember/utils';

export default class PollIndexController extends Controller {
  @service flashNotice;
  @service store;

  @tracked errorMessage = null;

  constructor() {
    super(...arguments);
    this.formLoadOrCreateUtil = new FormLoadOrCreateUtil(this);
  }

  // eslint-disable-next-line ember/no-computed-properties-in-native-classes
  @computed('model.form.currentUserCanRespond')
  get canSubmitResponse() {
    const { form } = this.model;
    return !isNone(form) && form.get('currentUserCanRespond');
  }

  get optionsWithResults() {
    // options is an async hasMany: use its loaded content
    const options = this.model.poll.question?.options.content ?? [];
    const amountOfResponses = this.model.poll.form.get('amountOfResponses');

    const results = options.map((option) => {
      // When multiple answers per user are allowed we need to divide by the total amount of users
      // When only one answer is allowed we need to divided by the total amount of answers,
      // which is equal to the total amount of users in that case
      const percentage = (option.get('sumOfAnswers') / amountOfResponses) * 100;

      const roundedPercentage = percentage.toFixed();

      return EmberObject.create({
        label: option.get('option'),
        value: option.get('sumOfAnswers'),
        percentage: roundedPercentage,
        style: htmlSafe(`width: ${percentage}%`),
      });
    });
    return results.toSorted((a, b) => compare(a.value, b.value)).reverse();
  }

  @action
  submitResponse() {
    const { currentUserResponse } = this.model;
    const { form } = this.model;
    currentUserResponse
      .saveWithAnswers()
      .then(() => {
        // The response is the first thing that is saved (in order to save answers), so currently the response is
        // always 'incomplete'. Furthermore, the form has a field 'amountOfResponses' which should be updated.
        // We now reload the response and the corresponding form.
        currentUserResponse.reload();
        form.reload();
        this.model.poll.loadResults();
        this.flashNotice.sendSuccess('Keuze opgeslagen');
      })
      .catch((error) => {
        this.errorMessage = error.message;
        if (
          error.errors &&
          error.errors.some(
            (e) => e.source?.pointer === '/data/relationships/user'
          )
        ) {
          this.errorMessage =
            'Er is al een keuze gevonden, probeer eerst te refreshen, zie je dit formulier dan nog? Neem dan contact op met de ict-commissie.';
        }
      });
  }
}
