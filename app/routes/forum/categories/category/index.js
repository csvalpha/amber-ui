import { AuthenticatedRoute } from 'amber-ui/routes/application/application';
import { service } from '@ember/service';

export default class CategoryIndexRoute extends AuthenticatedRoute {
  @service router;

  beforeModel() {
    this.router.transitionTo('forum.categories.category.threads');
  }

  canAccess() {
    return this.abilities.can('show forum/categories');
  }
}
