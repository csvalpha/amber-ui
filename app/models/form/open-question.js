import Model, { hasMany, belongsTo, attr } from '@ember-data/model';

export default class OpenQuestion extends Model {
  @attr question;
  @attr fieldType;
  @attr position;
  @attr required;
  @attr('date') createdAt;
  @attr('date') updatedAt;

  // Relations
  @belongsTo('form/form', { async: true, inverse: 'openQuestions' }) form;
  @hasMany('form/open-question-answer', { async: true, inverse: 'question' })
  answers;

  // Getters
  isOpenQuestion = true;

  get sumOfAnswers() {
    if (this.fieldType === 'number') {
      const answers =
        this.answers.content?.filter((answer) => answer.completed) ?? [];
      return answers
        .map((answer) => answer.answer)
        .reduce((a, b) => {
          return parseFloat(a) + parseFloat(b);
        }, 0);
    }

    return null;
  }
}
