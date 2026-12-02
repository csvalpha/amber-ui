import { action } from '@ember/object';
import { inject as service } from '@ember/service';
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

  @action
  onPikadaySelection(selectedDate) {
    this.updateDateValue(moment(selectedDate));
  }
}
