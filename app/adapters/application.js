import JSONAPIAdapter from '@ember-data/adapter/json-api';
import { underscore } from '@ember/string';
import { service } from '@ember/service';
import ENV from 'amber-ui/config/environment';
import { UnauthorizedError } from '@ember-data/adapter/error';

import { pluralize } from '@warp-drive/utilities/string';

export default class ApplicationAdapter extends JSONAPIAdapter {
  @service session;

  host = ENV.api.hostname;
  coalesceFindRequests = true;

  get headers() {
    let headers = {};
    if (this.session.isAuthenticated) {
      headers.Authorization = `Bearer ${this.session.data.authenticated.access_token}`;
      document.documentElement.classList.add('authenticated');
    }

    return headers;
  }

  async ajax(...args) {
    try {
      await this.session.ensureValidAccessToken();
    } catch {
      // The request below gets a 401, which is handled there
    }

    const accessToken = this.session.accessToken;
    try {
      return await super.ajax(...args);
    } catch (error) {
      if (
        !(error instanceof UnauthorizedError) ||
        !this.session.isAuthenticated
      ) {
        throw error;
      }

      // The access token was refused. Get a new one, unless another tab
      // already did, and try once more. The API refuses a request with a 401
      // before handling it, so repeating it is safe.
      if (this.session.accessToken === accessToken) {
        try {
          await this.session.refreshAccessToken();
        } catch (refreshError) {
          // When the API refuses the refresh token (e.g. it was revoked), the
          // login can not be renewed, so log out to let the user log in
          // again. After a network or server error the next request tries
          // again.
          if (refreshError.isTerminal) {
            await this.session.invalidate();
          }
          throw error;
        }
      }

      return super.ajax(...args);
    }
  }

  // See https://github.com/rails-api/active_model_serializers/blob/ce17a1b30540b09523ba3d6643b3ca19eca3f5bf/docs/integrations/ember-and-json-api.md#adapter-changes
  pathForType(type) {
    const underscored = underscore(type);
    return pluralize(underscored);
  }

  // Some internal query params should be mapped to other params for API requests
  query(store, type, query) {
    if (query.search) {
      if (!query.filter) {
        query.filter = {};
      }

      query.filter.search = query.search;
      delete query.search;
    }

    return super.query(store, type, query);
  }
}
