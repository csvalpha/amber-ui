import Model, { belongsTo, attr } from '@ember-data/model';
import { isNone } from '@ember/utils';
import moment from 'moment';

export default class Poll extends Model {
  // Properties
  @attr('date') createdAt;
  @attr('date') updatedAt;

  // Relations
  @belongsTo('user', { async: true, inverse: null }) author;
  @belongsTo('form/form', { async: true, inverse: null }) form;

  // getters
  get question() {
    // Undefined until the form and its questions have loaded
    return this.form.get('closedQuestions')?.content?.[0];
  }

  get currentUserCanRespond() {
    return this.form.get('currentUserCanRespond');
  }

  get currentUserResponseCompleted() {
    return this.form.curentUserResponseCompleted;
  }

  get closesLater() {
    return moment().isBefore(this.form.get('respondUntil'));
  }

  get opensLater() {
    return moment().isBefore(this.form.get('respondFrom'));
  }

  get closedWithNoResponses() {
    return (
      moment().isAfter(this.form.get('respondUntil')) &&
      this.form.get('amountOfResponses') === 0
    );
  }

  // Methods
  // The API only gives the ids of the answers of an option, so fetch them to be able to count them
  async loadResults() {
    const form = await this.form;
    const questions = await form.closedQuestions;
    const options = await questions[0].options;
    await Promise.all(
      options.map((option) => option.hasMany('answers').reload())
    );
  }

  saveWithForm() {
    return this.form.then((form) => {
      if (!isNone(form)) {
        return form.saveWithQuestions().then(() => {
          return this.save();
        });
      }

      return this.save();
    });
  }

  rollbackAttributesAndForm() {
    this.rollbackAttributes();
    this.form.then((form) => {
      form?.rollbackAttributesAndQuestions();
    });
  }
}
