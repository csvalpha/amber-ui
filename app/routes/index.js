import { ApplicationRoute } from 'amber-ui/routes/application/application';

export default class IndexRoute extends ApplicationRoute {
  get pageActions() {
    return [
      {
        link: 'articles.new',
        title: 'Nieuw artikel',
        icon: 'plus',
        canAccess: this.abilities.can('create articles'),
      },
    ];
  }

  model(params) {
    // The public home page does not use articles, so don't request them
    // (and don't hit the error page when the backend is unreachable)
    if (!this.session.isAuthenticated) {
      return null;
    }

    params.sort = '-pinned,-created_at';
    return this.store.queryPaged('article', params);
  }
}
