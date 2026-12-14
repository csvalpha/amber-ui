import Route from '@ember/routing/route';
import { service } from '@ember/service';

export class ApplicationRoute extends Route {
  @service abilities;
  @service session;
  @service store;

  queryParams = {
    search: {
      refreshModel: true,
    },
    sort: {
      refreshModel: true,
    },
    page: {
      refreshModel: true,
    },
  };

  get pageActions() {
    return [];
  }

  setupController(controller) {
    super.setupController(...arguments);
    // Read pageActions and tabItems through the route on every render instead
    // of copying them once, so their canAccess checks update when the user's
    // permissions load after the page was set up.
    const route = this;
    Object.defineProperties(controller, {
      pageActions: { configurable: true, get: () => route.pageActions },
      tabItems: { configurable: true, get: () => route.tabItems },
    });
  }

  buildRouteInfoMetadata() {
    return {
      breadcrumb: this.breadcrumb,
    };
  }
}

export class AuthenticatedRoute extends ApplicationRoute {
  beforeModel(transition) {
    // Check authentication
    this.session.requireAuthentication(transition, 'login');

    // Check authorization (when canAccess does not need the model)
    if (this.canAccess.length === 0) {
      if (!this.canAccess()) {
        this.onAccessDenied(transition);
      }
    }
  }

  afterModel(model, transition) {
    // Check authorization (when canAccess does not need the model)
    if (this.canAccess.length === 1) {
      if (!this.canAccess(model)) {
        this.onAccessDenied(transition);
      }
    }

    if (this.canAccess.length > 1) {
      throw new Error(
        'canAccess method with more than 1 argument found, authorization is not performed'
      );
    }

    return super.afterModel(model, transition);
  }

  onAccessDenied(transition) {
    const error = new Error(
      `Access denied for route ${
        transition.targetName
      } with params ${JSON.stringify(transition.params)}`
    );
    error.isAuthorizationError = true;
    throw error;
  }
}

export default ApplicationRoute;
