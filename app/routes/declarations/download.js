import { AuthenticatedRoute } from 'amber-ui/routes/application/application';

export default class DeclarationsDownloadRoute extends AuthenticatedRoute {
  breadcrumb = { title: 'Declaraties downloaden' };

  canAccess() {
    return this.abilities.can('show declarations');
  }

  // The committees that allow declarations: all of them for the treasurer, otherwise the ones you are in
  // (like GroupPolicy#declarations? in amber-api)
  async model() {
    const groups = [
      ...(await this.store.query('group', {
        // eslint-disable-next-line camelcase -- API filter name
        filter: { declarations_allowed: true },
        sort: 'name',
      })),
    ];
    if (this.abilities.can('show all declarations')) {
      return groups;
    }
    const memberships = await this.session.currentUser.memberships;
    const groupIds = memberships
      .filter((membership) => membership.userIsCurrentlyMember)
      .map((membership) => membership.belongsTo('group').id());
    return groups.filter((group) => groupIds.includes(group.id));
  }
}
