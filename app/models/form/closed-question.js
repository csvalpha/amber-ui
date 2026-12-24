import Model, { belongsTo, hasMany, attr } from '@ember-data/model';
import { all } from 'rsvp';
import { compare } from 'amber-ui/utils/compare';

export default class ClosedQuestion extends Model {
  @attr question;
  @attr fieldType;
  @attr position;
  @attr required;
  @attr('date') createdAt;
  @attr('date') updatedAt;

  // Relations
  @belongsTo('form/form', { async: true, inverse: 'closedQuestions' }) form;

  @hasMany('form/closed-question-option', { async: true, inverse: 'question' })
  options;

  // Getters
  isOpenQuestion = false;

  get isMultipleChoice() {
    return this.fieldType === 'checkbox';
  }

  get sortedOptions() {
    return (
      this.options.content?.toSorted((a, b) =>
        compare(a.position, b.position)
      ) ?? []
    );
  }

  // Methods
  async saveWithOptions() {
    const closedQuestion = await this.save();
    const options = await closedQuestion.options;

    await all(options.map((option) => option.save()));

    return closedQuestion;
  }

  rollbackAttributesAndOptions() {
    this.options.forEach((option) => {
      option.rollbackAttributes();
    });
    this.rollbackAttributes();
  }
}
