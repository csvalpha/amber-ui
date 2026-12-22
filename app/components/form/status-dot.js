import Component from '@glimmer/component';

export default class FormStatusDotComponent extends Component {
  get colorIndicatorClass() {
    const { form } = this.args;
    if (form == null || form.get('currentUserResponseCompleted')) {
      return 'bg-success';
    }

    return form.get('canRespond') ? 'bg-info' : 'badge-default';
  }
}
