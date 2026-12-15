import Component from '@glimmer/component';
import { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';

export default class ToolsForumPostsComponent extends Component {
  @service store;

  // store.query returns a plain promise, which #each can't iterate
  @tracked threads = [];

  constructor() {
    super(...arguments);

    this.store
      .query('forum/thread', {
        sort: '-updated_at',
        page: { number: '1', size: 7 },
      })
      .then((result) => {
        this.threads = result;
      });
  }
}
