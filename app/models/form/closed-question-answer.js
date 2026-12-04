import { belongsTo, attr } from '@ember-data/model';
import DirtySaveModel from 'amber-ui/models/application/dirty-save';

export default class ClosedQuestionAnswer extends DirtySaveModel {
  @attr('date') createdAt;
  @attr('date') updatedAt;

  // Relations
  @belongsTo('form/closed-question-option', { async: true, inverse: 'answers' })
  option;

  @belongsTo('form/response', { async: true, inverse: 'closedQuestionAnswers' })
  response;

  // Getters
  get question() {
    return this.option.then((option) => option?.question);
  }
}
