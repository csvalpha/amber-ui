import Component from '@glimmer/component';

export default class BreadcrumbsComponent extends Component {
  get currentRouteInfo() {
    return this.args.routeInfos.at(-1);
  }
}
