import Component from '@glimmer/component';
import { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';

export default class ToolsRecentPollsComponent extends Component {
  @service store;

  // store.query returns a plain promise, which #each can't iterate
  @tracked polls = [];

  constructor() {
    super(...arguments);

    this.store
      .query('poll', {
        sort: '-created_at',
        page: { number: '1', size: 5 },
      })
      .then((result) => {
        this.polls = result;
      });
  }
}
