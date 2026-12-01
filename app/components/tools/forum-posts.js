import Component from '@glimmer/component';
import { inject as service } from '@ember/service';

export default class ToolsForumPostsComponent extends Component {
  @service store;

  threads = this.store.query('forum/thread', {
    sort: '-updated_at',
    page: { number: '1', size: 7 },
  });
}
