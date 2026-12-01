import Component from '@glimmer/component';
import { inject as service } from '@ember/service';

export default class ToolsUpcomingActivitiesComponent extends Component {
  @service store;
  @service session;

  amountOfActivities = 5;

  // Remembers the query per current user, so it runs again once the user is
  // loaded (the page size depends on it) but not on every render
  queryCache = { user: undefined, query: null };

  get activities() {
    const { currentUser } = this.session;
    const { queryCache } = this;
    if (!queryCache.query || queryCache.user !== currentUser) {
      const params = {
        filter: { upcoming: true },
        sort: 'start_time',
      };

      if (currentUser) {
        params.page = { size: this.amountOfActivities };
      }

      queryCache.user = currentUser;
      queryCache.query = this.store.query('activity', params);
    }

    return queryCache.query;
  }
}
