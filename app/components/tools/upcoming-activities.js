import Component from '@glimmer/component';
import { inject as service } from '@ember/service';

export default class ToolsUpcomingActivitiesComponent extends Component {
  @service store;
  @service session;

  amountOfActivities = 5;

  activities = this.store.query('activity', this.queryParams);

  get queryParams() {
    const params = {
      filter: { upcoming: true },
      sort: 'start_time',
    };

    if (this.session.currentUser) {
      params.page = { size: this.amountOfActivities };
    }

    return params;
  }
}
