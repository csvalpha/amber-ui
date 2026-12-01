import Component from '@glimmer/component';
import { action } from '@ember/object';
import moment from 'moment';

export default class InputTimeInputComponent extends Component {
  momentFieldsToUpdate = ['hour', 'minute'];
  // Format the time should be in for the time input value
  // This is, as specified in http://w3c.github.io/html-reference/input.time.html#input.time.attrs.value, the partial-time
  // format as defined in RFC 3339
  inputValueFormat = 'HH:mm';

  // Transforms the Date object to a string for the input element
  get inputValue() {
    return moment(this.args.dateValue).format(this.inputValueFormat);
  }

  @action
  updateInputValue(event) {
    this.updateDateValue(moment(event.target.value, this.inputValueFormat));
  }

  updateDateValue(updatedMomentValue) {
    let momentValue = moment(this.args.dateValue);

    if (momentValue.isValid()) {
      this.momentFieldsToUpdate.forEach((fieldName) => {
        momentValue.set(fieldName, updatedMomentValue.get(fieldName));
      });
    } else {
      momentValue = updatedMomentValue;
    }

    this.args.onChange(momentValue.toDate());
  }
}
