import Component from '@glimmer/component';
import { action } from '@ember/object';
import { assert } from '@ember/debug';
import { isArray } from '@ember/array';
import { toArray } from 'amber-ui/utils/array';

export default class ModelFormCheckboxButtonComponent extends Component {
  get groupValue() {
    return this.args.groupValue ?? [];
  }

  get checked() {
    return this.groupValue.includes(this.args.value);
  }

  @action
  change() {
    assert(
      `Group value of a checkbox group (name=${this.args.name}) should be an array!`,
      isArray(this.groupValue)
    );
    const { value } = this.args;
    const groupValue = toArray(this.groupValue);
    const newGroupValue = groupValue.includes(value)
      ? groupValue.filter((item) => item !== value)
      : [...groupValue, value];

    this.args.onChange(newGroupValue);
  }
}
