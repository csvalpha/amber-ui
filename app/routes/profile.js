import { AuthenticatedRoute } from 'amber-ui/routes/application/application';
import { service } from '@ember/service';

export default class ProfileRoute extends AuthenticatedRoute {
  @service router;

  canAccess() {
    return this.abilities.can('show own users');
  }

  redirect() {
    this.router.transitionTo('users.user', this.session.currentUser.id);
  }
}
