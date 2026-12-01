import Component from '@glimmer/component';
import { isNone } from '@ember/utils';

export default class FormStatusDotComponent extends Component {
  get colorIndicatorClass() {
    const { form } = this.args;
    if (isNone(form) || form.get('currentUserResponseCompleted')) {
      return 'bg-success';
    }

    return form.get('canRespond') ? 'bg-info' : 'badge-default';
  }
}
