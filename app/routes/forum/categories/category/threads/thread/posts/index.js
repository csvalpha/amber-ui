import { AuthenticatedRoute } from 'amber-ui/routes/application/application';
import { bindArrowKeys } from 'amber-ui/utils/arrow-keys';
import { service } from '@ember/service';

export default class PostsIndexRoute extends AuthenticatedRoute {
  @service fetch;
  @service router;

  constructor() {
    super(...arguments);

    this.router.on('routeDidChange', () => {
      const thread = this.modelFor('forum.categories.category.threads.thread');
      if (thread) {
        // only mark as read if we are in a thread
        this.fetch.fetch(`/forum/threads/${thread.id}/mark_read`, {
          method: 'POST',
        });
      }
    });
  }

  get pageActions() {
    return [
      {
        link: 'forum.categories.category.threads.thread.edit',
        title: 'Wijzigen',
        icon: 'pencil',
        linkArgument: this.controller.model,
        canAccess: this.abilities.can('edit forum/threads'),
      },
      {
        link: 'forum.categories.category.threads.thread.destroy',
        title: 'Verwijderen',
        icon: 'trash',
        linkArgument: this.controller.model,
        canAccess: this.abilities.can('destroy forum/threads'),
      },
    ];
  }

  canAccess() {
    return this.abilities.can('show forum/posts');
  }

  async model(params) {
    const model = this.modelFor('forum.categories.category.threads.thread');
    await model.queryPostsPaged(params);
    return model;
  }

  afterModel(model) {
    // The post count we computed the page from can be outdated (for example
    // after deleting a post), so go to the real last page when we overshoot
    const { page, totalPages } = model.postsPaged.meta;
    if (totalPages > 0 && page > totalPages) {
      this.router.replaceWith({ queryParams: { page: totalPages } });
    }
  }

  resetController(controller, isExiting, transition) {
    super.resetController(controller, isExiting, transition);
    if (isExiting) {
      controller.send('resetNewContent');
    }
  }

  activate() {
    this.unbindArrowKeys = bindArrowKeys({
      previous: () => this.controller.goToPreviousPage(),
      next: () => this.controller.goToNextPage(),
    });
  }

  deactivate() {
    this.unbindArrowKeys();
  }
}
