import Component from '@glimmer/component';
import { findBy } from 'amber-ui/utils/array';

export class ClosedQuestionBaseComponent extends Component {
  get options() {
    return this.args.question.sortedOptions.map((option) => ({
      label: option.get('option'),
      value: option.id,
    }));
  }

  get inputIdentifier() {
    return `question-${this.args.question.id}`;
  }
}

export default class ClosedQuestionComponent extends ClosedQuestionBaseComponent {
  // Used as model and property by ModelForm::RadioGroup
  get selectedOptionId() {
    return this.args.answer.get('option.id');
  }

  set selectedOptionId(value) {
    const option = findBy(this.args.question.options, 'id', value);
    this.args.answer.set('option', option);
  }
}
