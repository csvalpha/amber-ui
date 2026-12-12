import { ApplicationRoute } from 'amber-ui/routes/application/application';
import { service } from '@ember/service';

export default class ForumIndexRoute extends ApplicationRoute {
  @service router;

  beforeModel() {
    this.router.transitionTo('forum.categories');
  }
}
