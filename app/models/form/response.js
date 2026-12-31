import { hasMany, belongsTo, attr } from '@ember-data/model';
import DirtySaveModel from 'amber-ui/models/application/dirty-save';

export default class Response extends DirtySaveModel {
  @attr('date') createdAt;
  @attr('date') updatedAt;
  @attr('boolean') completed;

  @belongsTo('form/form', { async: true, inverse: 'responses' }) form;
  @belongsTo('user', { async: true, inverse: null }) user;
  @hasMany('form/open-question-answer', { async: true, inverse: 'response' })
  openQuestionAnswers;

  @hasMany('form/closed-question-answer', { async: true, inverse: 'response' })
  closedQuestionAnswers;

  get answersPromise() {
    return Promise.all([
      this.openQuestionAnswers,
      this.closedQuestionAnswers,
    ]).then(([openQuestionAnswers, closedQuestionAnswers]) => [
      ...openQuestionAnswers,
      ...closedQuestionAnswers,
    ]);
  }

  get groupedAnswersPromise() {
    // For the id of the question, we have to wait until the answers are actually loaded.
    // Furthermore, for the closed question answers we have to wait until the linked options are loaded
    // (the question is linked to the answer through the option).
    return this.answersPromise
      .then(async (answers) => {
        await Promise.all(
          (await this.closedQuestionAnswers).map(
            (closedQuestionAnswer) => closedQuestionAnswer.option
          )
        );
        answers.sort((answer1, answer2) =>
          answer1.option && answer2.option
            ? answer1.option.get('position') - answer2.option.get('position')
            : 0
        );
        return answers;
      })
      .then(this.groupAnswers);
  }

  get userFullName() {
    return this.user.then((user) => user.fullName);
  }

  groupAnswers(answers) {
    return answers.reduce(async (resultPromise, answer) => {
      const result = await resultPromise;
      const questionId = (await answer.question)?.id;
      if (questionId) {
        result[questionId] ??= [];
        result[questionId].push(answer);
      }

      return result;
    }, []);
  }

  async saveWithAnswers() {
    const response = await this.saveIfDirty();
    const answers = await response.answersPromise;
    await Promise.all(
      answers.map(async (answer) => {
        if (
          (await answer.option)?.option ||
          answer.answer ||
          (await answer.question)?.required
        ) {
          return answer.saveIfDirty();
        }
      })
    );
    return response;
  }

  // Only the loaded answers can have changes, so don't load the others
  rollbackAttributesAndAnswers() {
    [
      this,
      ...(this.hasMany('openQuestionAnswers').value() ?? []),
      ...(this.hasMany('closedQuestionAnswers').value() ?? []),
    ].forEach((model) => model.rollbackAttributes());
  }
}
