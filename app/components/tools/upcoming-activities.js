import Component from '@glimmer/component';
import { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';

// store.query returns a plain promise, which #each can't iterate: keep the
// loaded activities in a tracked property instead
class QueryResult {
  @tracked activities = [];

  constructor(promise) {
    promise.then((activities) => {
      this.activities = activities;
    });
  }
}

export default class ToolsUpcomingActivitiesComponent extends Component {
  @service store;
  @service session;

  amountOfActivities = 5;

  // Remembers the query per current user, so it runs again once the user is
  // loaded (the page size depends on it) but not on every render
  queryCache = { user: undefined, result: null };

  get activities() {
    const { currentUser } = this.session;
    const { queryCache } = this;
    if (!queryCache.result || queryCache.user !== currentUser) {
      const params = {
        filter: { upcoming: true },
        sort: 'start_time',
      };

      if (currentUser) {
        params.page = { size: this.amountOfActivities };
      }

      queryCache.user = currentUser;
      queryCache.result = new QueryResult(this.store.query('activity', params));
    }

    return queryCache.result.activities;
  }
}
