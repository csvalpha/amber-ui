import { tracked } from '@glimmer/tracking';
import { ClosedQuestionBaseComponent } from './closed-question';

export default class MultipleChoiceQuestionComponent extends ClosedQuestionBaseComponent {
  @tracked _selectedOptionIds = null;

  // Used as model and property by ModelForm::CheckboxGroup
  get selectedOptionIds() {
    return this._selectedOptionIds ?? this.args.answers.mapBy('option.id');
  }

  set selectedOptionIds(optionIds) {
    this._selectedOptionIds = optionIds;
    this.args.updateAnswers(this.args.question, optionIds);
  }

  get requiredAndNothingSelected() {
    return this.args.question.required && this.selectedOptionIds.length === 0;
  }
}
