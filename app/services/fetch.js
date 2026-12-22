import Service, { service } from '@ember/service';
import ENV from 'amber-ui/config/environment';
import { waitForPromise } from '@ember/test-waiters';

export default class FetchService extends Service {
  @service session;

  // `url` is relative to the API version (/declarations/1/book); pass `unversioned: true` for
  // endpoints without a version, such as OAuth (/oauth/authorize)
  fetch(url, { unversioned = false, ...args } = {}) {
    // The waiter makes tests wait for the request, like settled() does for
    // ember-data requests.
    return waitForPromise(this._fetch(url, unversioned, args));
  }

  async _fetch(url, unversioned, args) {
    const prefix = unversioned
      ? ENV.api.host
      : `${ENV.api.host}/${ENV.api.version}`;
    url = prefix + url;
    try {
      await this.session.ensureValidAccessToken();
    } catch {
      // The request below gets a 401, which the caller handles
    }

    if (!args.headers) {
      args.headers = {};
    }

    const authorization = this.authorizationHeader();
    if (authorization) {
      args.headers.Authorization = authorization;
    }

    return fetch(url, args);
  }

  post(url, args = {}) {
    args.method = 'POST';
    this._parseBody(args);
    this._setHeaders(args);
    return this.fetch(url, args);
  }

  patch(url, args = {}) {
    args.method = 'PATCH';
    this._parseBody(args);
    this._setHeaders(args);
    return this.fetch(url, args);
  }

  _parseBody(args) {
    if (args.body) {
      args.body = JSON.stringify(args.body);
    }
  }

  _setHeaders(args) {
    if (!args.headers) {
      args.headers = {};
    }

    args.headers.Accept = 'application/vnd.api+json';
    args.headers['Content-Type'] = 'application/vnd.api+json';
  }

  authorizationHeader() {
    const accessToken = this.session.data.authenticated.access_token;
    if (accessToken) {
      return `Bearer ${accessToken}`;
    }
  }
}
