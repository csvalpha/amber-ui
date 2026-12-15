import { action } from '@ember/object';
import { service } from '@ember/service';
import { isNone } from '@ember/utils';
import moment from 'moment';
import InputTimeInputComponent from './time-input';

export default class InputDateInputComponent extends InputTimeInputComponent {
  @service media;

  momentFieldsToUpdate = ['year', 'month', 'date'];

  // Format the date should be in for the native date input value
  // This is, as specified in http://w3c.github.io/html-reference/input.date.html#input.date.attrs.value, the full-date
  // format as defined in RFC 3339
  inputValueFormat = 'YYYY-MM-DD';

  // Format used to display the date in the pikaday input
  pikadayFormat = 'DD-MM-YYYY';

  pikadayI18n = {
    previousMonth: 'Vorige maand',
    nextMonth: 'Volgende maand',
    months: moment.localeData()._months,
    weekdays: moment.localeData()._weekdays,
    weekdaysShort: moment.localeData()._weekdaysShort,
  };

  get showNativeDateInput() {
    return this.media.isMobile;
  }

  get inputValue() {
    return isNone(this.args.dateValue) ? '' : super.inputValue;
  }

  // An emptied input clears the date, so an optional date can be removed again
  @action
  updateInputValue(event) {
    if (event.target.value === '') {
      this.args.onChange(null);
    } else {
      super.updateInputValue(event);
    }
  }

  // Pikaday only reports picked dates, so clearing the text is handled here
  @action
  onPikadayInputChange(event) {
    if (event.target.value === '') {
      this.args.onChange(null);
    }
  }

  @action
  onPikadaySelection(selectedDate) {
    this.updateDateValue(moment(selectedDate));
  }
}
