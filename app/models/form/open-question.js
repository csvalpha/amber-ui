import Model, { hasMany, belongsTo, attr } from '@ember-data/model';
import { filterBy, mapBy } from 'amber-ui/utils/array';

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
      const answers = filterBy(this.answers, 'completed', true);
      return mapBy(answers, 'answer').reduce((a, b) => {
        return parseFloat(a) + parseFloat(b);
      }, 0);
    }

    return null;
  }
}
