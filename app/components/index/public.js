import { inject as service } from '@ember/service';
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';

export default class PublicComponent extends Component {
  @service store;
  @service session;

  @tracked doubleActivityColumns;
  @tracked activities;

  constructor() {
    super(...arguments);
    const params = {
      filter: { upcoming: true },
      sort: 'start_time',
      page: { size: 6 },
    };

    this.store
      .query('activity', params)
      .then((retrievedActivities) => {
        this.activities = retrievedActivities;
        this.doubleActivityColumns = retrievedActivities.length > 3;
      })
      .catch(() => {
        // Show the page without activities when the backend is down
        this.activities = [];
      });
  }
}
