import Component from '@glimmer/component';
import { inject as service } from '@ember/service';

export default class ToolsRecentPollsComponent extends Component {
  @service store;

  polls = this.store.query('poll', {
    sort: '-created_at',
    page: { number: '1', size: 5 },
  });
}
