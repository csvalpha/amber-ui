import { AuthenticatedRoute } from 'amber-ui/routes/application/application';

export default class GroupDeclarationsRoute extends AuthenticatedRoute {
  get breadcrumb() {
    return { title: `${this.controller.model.name} declaraties` };
  }

  canAccess(model) {
    return this.abilities.can('download declarations of group', model);
  }
}
