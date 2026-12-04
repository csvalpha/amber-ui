import { tracked } from '@glimmer/tracking';
import { ClosedQuestionBaseComponent } from './closed-question';
import { mapBy } from 'amber-ui/utils/array';

export default class MultipleChoiceQuestionComponent extends ClosedQuestionBaseComponent {
  // Shows a click right away, while the answers are only updated after a delay
  @tracked pendingOptionIds = null;

  // Used as model and property by ModelForm::CheckboxGroup
  get selectedOptionIds() {
    return this.pendingOptionIds ?? mapBy(this.args.answers, 'option.id');
  }

  set selectedOptionIds(optionIds) {
    this.pendingOptionIds = optionIds;
    this.args.updateAnswers(this.args.question, optionIds);
    // updateAnswers applies the change after 10ms; from then on the answers
    // are the source of truth again
    setTimeout(() => {
      if (!this.isDestroying && !this.isDestroyed) {
        this.pendingOptionIds = null;
      }
    }, 50);
  }

  get requiredAndNothingSelected() {
    return this.args.question.required && this.selectedOptionIds.length === 0;
  }
}
