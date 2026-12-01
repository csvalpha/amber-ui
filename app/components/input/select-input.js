import Component from '@glimmer/component';
import { action } from '@ember/object';

export default class InputSelectInputComponent extends Component {
  @action
  change(event) {
    this.args.onChange?.(event.target.value);
  }
}
