import Component from '@glimmer/component';
import { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';

export default class ToolsClosingActivitiesComponent extends Component {
  @service store;

  // store.query returns a plain promise, which #each can't iterate
  @tracked activities = [];

  constructor() {
    super(...arguments);

    this.store
      .query('activity', {
        filter: { closing: true },
        // Include form for correct display of form-opened-label
        include: 'form',
        sort: 'form_respond_until',
      })
      .then((result) => {
        this.activities = result;
      });
  }
}
