import Model, { hasMany, attr } from '@ember-data/model';
import { all } from 'rsvp';
import moment from 'moment';
import { compare } from '@ember/utils';

export default class Form extends Model {
  @attr respondFrom;
  @attr respondUntil;
  @attr amountOfResponses;
  @attr currentUserResponseCompleted;
  @attr currentUserResponseId;
  @attr('date') createdAt;
  @attr('date') updatedAt;

  // Relations
  @hasMany('form/open-question', { async: true, inverse: 'form' })
  openQuestions;

  @hasMany('form/closed-question', { async: true, inverse: 'form' })
  closedQuestions;

  @hasMany('form/response', { async: true, inverse: 'form' }) responses;

  // Computed properties
  get hasResponses() {
    return this.amountOfResponses > 0;
  }

  get questions() {
    return [
      ...(this.openQuestions.content ?? []),
      ...(this.closedQuestions.content ?? []),
    ];
  }

  get sortedQuestions() {
    return this.questions.toSorted((a, b) => compare(a.position, b.position));
  }

  get sortedResponses() {
    return (
      this.responses.content?.toSorted((a, b) =>
        compare(a.belongsTo('user').id(), b.belongsTo('user').id())
      ) ?? []
    );
  }

  get currentUserCanRespond() {
    return !this.currentUserResponseCompleted && this.canRespond;
  }

  get canRespond() {
    const now = moment();
    const respondFrom = moment(this.respondFrom);
    const respondUntil = moment(this.respondUntil);

    return now.isAfter(respondFrom) && now.isBefore(respondUntil);
  }

  get opensLater() {
    const now = moment();
    const respondFrom = moment(this.respondFrom);

    return now.isBefore(respondFrom);
  }

  // Methods
  saveWithQuestions() {
    return this.save().then((form) => {
      const questionSavePromises = [
        ...form.get('openQuestions').map((question) => question.save()),
        ...form
          .get('closedQuestions')
          .map((question) => question.saveWithOptions()),
      ];

      return all(questionSavePromises).then(() => {
        return form;
      });
    });
  }

  rollbackAttributesAndQuestions() {
    this.openQuestions.forEach((openQuestion) => {
      openQuestion.rollbackAttributes();
    });
    this.closedQuestions.forEach((closedQuestion) => {
      closedQuestion.rollbackAttributesAndOptions();
    });
    this.rollbackAttributes();
  }
}
