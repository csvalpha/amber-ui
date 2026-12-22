import { AuthenticatedRoute } from 'amber-ui/routes/application/application';

export default class UserArchiveRoute extends AuthenticatedRoute {
  breadcrumb = { title: 'Gebruiker archiveren' };

  canAccess(model) {
    return this.abilities.can('archive user', model);
  }
}
