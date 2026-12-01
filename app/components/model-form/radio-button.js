import Component from '@glimmer/component';
import { action } from '@ember/object';

export default class ModelFormRadioButtonComponent extends Component {
  get checked() {
    return this.args.groupValue === this.args.value;
  }

  @action
  change() {
    if (this.args.groupValue !== this.args.value) {
      this.args.onChange(this.args.value);
    }
  }
}
