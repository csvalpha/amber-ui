import { inject as service } from '@ember/service';
import Component from '@glimmer/component';
import { action } from '@ember/object';
import { findBy, mapBy, toArray } from 'amber-ui/utils/array';

export default class FormResponseComponent extends Component {
  @service store;
  @action
  updateMultipleChoiceAnswers(question, optionIds) {
    setTimeout(() => {
      const answers = question.get('linkedAnswers');
      const previousOptionIds = mapBy(answers, 'option.id');
      const removedOptionIds = previousOptionIds.filter(
        (id) => !optionIds.includes(id)
      );
      const addedOptionIds = optionIds.filter(
        (id) => !previousOptionIds.includes(id)
      );

      let linkedAnswers = toArray(answers);
      removedOptionIds.forEach((removedOptionId) => {
        const removedAnswer = findBy(answers, 'option.id', removedOptionId);
        linkedAnswers = linkedAnswers.filter(
          (answer) => answer !== removedAnswer
        );
        removedAnswer.deleteRecord();
      });

      addedOptionIds.forEach((addedOptionId) => {
        const option = this.store.peekRecord(
          'form/closed-question-option',
          addedOptionId
        );
        const addedAnswer = this.store.createRecord(
          'form/closed-question-answer',
          { response: this.args.response, option }
        );
        linkedAnswers = [...linkedAnswers, addedAnswer];
      });
      question.set('linkedAnswers', linkedAnswers);
    }, 10);
  }
}
