import { AuthenticatedRoute } from 'amber-ui/routes/application/application';
import { service } from '@ember/service';

export default class ThreadIndexRoute extends AuthenticatedRoute {
  @service router;
  @service store;

  beforeModel() {
    // Open a thread on its last page, where the most recent posts are
    const thread = this.modelFor('forum.categories.category.threads.thread');
    const lastPage = Math.max(
      Math.ceil((thread?.amountOfPosts ?? 0) / this.store.perPage),
      1
    );
    this.router.transitionTo('forum.categories.category.threads.thread.posts', {
      queryParams: { page: lastPage },
    });
  }

  canAccess() {
    return this.abilities.can('show forum/threads');
  }
}
