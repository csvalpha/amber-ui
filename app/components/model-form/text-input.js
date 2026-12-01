import Component from '@glimmer/component';
import { action, get, set } from '@ember/object';
import { isNone } from '@ember/utils';

export default class ModelFormTextInputComponent extends Component {
  get usesGrid() {
    return isNone(this.args.inputLayout);
  }

  get labelClass() {
    return this.args.labelClass ?? 'col-sm-2';
  }

  get inputWrapperClass() {
    return this.args.inputWrapperClass ?? 'col-sm-10';
  }

  get type() {
    return this.args.type ?? 'text';
  }

  get placeholder() {
    return this.args.placeholder ?? this.args.label;
  }

  get isInvalid() {
    return get(this.args.model, `errors.${this.args.property}.length`) > 0;
  }

  get inputValidityClass() {
    return this.isInvalid ? 'is-invalid' : '';
  }

  get inputIdentifier() {
    if (this.args.inputIdentifier) {
      return this.args.inputIdentifier;
    }

    // See http://stackoverflow.com/questions/34864580/ember-data-model-getmodelname-is-undefined-but-model-internalmodel-works
    // On why model.constructor.modelName is used instead of model.modelName
    return `${this.args.model.constructor.modelName}-form-${this.args.property}`;
  }

  get value() {
    return get(this.args.model, this.args.property);
  }

  @action
  setValue(value) {
    set(this.args.model, this.args.property, value);
  }
}
