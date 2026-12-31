import Component from '@glimmer/component';

export default class BreadcrumbsComponent extends Component {
  get currentRouteInfo() {
    return this.args.routeInfos.at(-1);
  }

  // The links pass every model of their route. A link without them takes them
  // from the page that is open, and breaks the app when that page changes to
  // the error page before the breadcrumbs update.
  get breadcrumbs() {
    return this.args.routeInfos.map((routeInfo) => ({
      routeInfo,
      models: this.modelsFor(routeInfo),
    }));
  }

  modelsFor(routeInfo) {
    const models = [];
    for (let info = routeInfo; info; info = info.parent) {
      models.unshift(...info.paramNames.map((name) => info.params[name]));
    }
    return models;
  }
}
