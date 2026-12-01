import Component from '@glimmer/component';
import { isNone } from '@ember/utils';

// Activities:
// status - color - icon
// open: yellow circle
// opensLater: gray clock
// signed in and open: green circle
// signed in and closed: green lock
// signed out and open: red circle
// signed out and closed: red lock
// not filled in and closed : graylock
//
// polls
// open: yellow circle
// opensLater: gray clock
// filled in and open: green circle
// filled in and closed: green lock
// (not filled in and) closed: gray lock

// closed always means lock except when it opens later
// open always means dot
export default class FormStatusIconComponent extends Component {
  get color() {
    const { form } = this.args;
    if (isNone(form)) {
      return 'success';
    }

    if (form.get('currentUserResponseCompleted')) {
      return 'success';
    } else if (form.get('canRespond')) {
      return 'primary';
    }

    return 'dark';
  }

  get icon() {
    const { form } = this.args;
    if (isNone(form)) {
      return 'circle';
    }

    if (form.get('canRespond')) {
      return 'circle';
    } else if (form.get('opensLater')) {
      return 'clock';
    }

    return 'lock';
  }
}
