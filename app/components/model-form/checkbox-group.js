import ModelFormTextInputComponent from './text-input';

export default class ModelFormCheckboxGroupComponent extends ModelFormTextInputComponent {
  get requiredAndNothingSelected() {
    return this.args.requiredAndNothingSelected ?? this.args.required;
  }
}
