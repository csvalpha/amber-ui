import JSONAPIAdapter from '@ember-data/adapter/json-api';
import { underscore } from '@ember/string';
import { service } from '@ember/service';
import ENV from 'amber-ui/config/environment';
import { UnauthorizedError } from '@ember-data/adapter/error';
import { MAX_PAGE_SIZE, isLastPage } from 'amber-ui/services/store';

import { pluralize } from '@warp-drive/utilities/string';

export default class ApplicationAdapter extends JSONAPIAdapter {
  @service session;

  // Host and namespace apart: the API's relationship links ('/v2/memberships?...') start at the host
  host = ENV.api.host;
  namespace = ENV.api.version;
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
      return await this.ajaxWithValidToken(...args);
    } catch (error) {
      // When the connection drops halfway a response, WarpDrive parses the
      // network error as JSON. Report the network error instead.
      if (error instanceof SyntaxError && error.payload instanceof Error) {
        throw error.payload;
      }
      throw error;
    }
  }

  async ajaxWithValidToken(...args) {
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

  // The API pages every list, a relationship's link (/v2/memberships?filter[group_id]=1) too,
  // so a has-many relationship is loaded page after page until it is complete
  async findHasMany(store, snapshot, url, relationship) {
    const separator = url.includes('?') ? '&' : '?';
    const data = [];
    const included = [];
    for (let number = 1; ; number++) {
      const page = `page[number]=${number}&page[size]=${MAX_PAGE_SIZE}&stats[total]=count`;
      const payload = await super.findHasMany(
        store,
        snapshot,
        `${url}${separator}${page}`,
        relationship
      );
      data.push(...payload.data);
      included.push(...(payload.included ?? []));
      if (isLastPage(payload.data.length, data.length, payload.meta)) {
        return { ...payload, data, included };
      }
    }
  }

  // Loads records by id. The API returns 25 records unless a page size is asked,
  // and at most MAX_PAGE_SIZE.
  findMany(store, type, ids, snapshots) {
    const url = this.buildURL(type.modelName, ids, snapshots, 'findMany');
    return this.ajax(url, 'GET', {
      data: { filter: { id: ids.join(',') }, page: { size: MAX_PAGE_SIZE } },
    });
  }

  groupRecordsForFindMany(...args) {
    return super.groupRecordsForFindMany(...args).flatMap((group) => {
      const pages = [];
      for (let i = 0; i < group.length; i += MAX_PAGE_SIZE) {
        pages.push(group.slice(i, i + MAX_PAGE_SIZE));
      }
      return pages;
    });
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
