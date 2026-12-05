import Component from '@glimmer/component';
import { service } from '@ember/service';

export default class ToolsClosingActivitiesComponent extends Component {
  @service store;

  activities = this.store.query('activity', {
    filter: { closing: true },
    // Include form for correct display of form-opened-label
    include: 'form',
    sort: 'form.respond_until',
  });
}
