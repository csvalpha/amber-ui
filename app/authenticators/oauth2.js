import OAuth2PasswordGrant from 'ember-simple-auth/authenticators/oauth2-password-grant';
import ENV from 'amber-ui/config/environment';

export default class OAuth2Authenticator extends OAuth2PasswordGrant {
  static id = 'oauth2';

  // OAuth has no API version
  serverTokenEndpoint = `${ENV.api.host}/oauth/token`;
  serverTokenRevocationEndpoint = `${ENV.api.host}/oauth/revoke`;
  clientId = ENV.clientId;

  // Used by the session service to refresh an expired token. On success the
  // authenticator updates the session data itself. On failure it rejects with
  // an error whose `isTerminal` tells whether the API refused the refresh
  // token (so the user must log in again), rather than a network or server
  // error that may pass.
  async refreshAccessToken(expiresIn, refreshToken, scope) {
    this._refreshFailure = null;
    try {
      return await this._refreshAccessToken(expiresIn, refreshToken, scope);
    } catch {
      // ember-simple-auth rejects without a reason, see makeRequest below
      const failure = this._refreshFailure;
      const error = new Error(
        `Access token could not be refreshed (${failure?.status ?? failure})`
      );
      // Doorkeeper answers invalid_grant with 400 and invalid_client with 401
      error.isTerminal = [400, 401].includes(failure?.status);
      throw error;
    }
  }

  // ember-simple-auth's refresh timer ignores this promise and it rejects
  // without a reason, for example when a laptop wakes up offline. The session
  // service refreshes again before the next request, so nothing is lost.
  _refreshAccessToken(...args) {
    const refresh = super._refreshAccessToken(...args);
    refresh.catch(() => {});
    return refresh;
  }

  makeRequest(url, data, headers) {
    const isRefresh = data.grant_type === 'refresh_token';
    return super.makeRequest(url, data, headers).catch((failure) => {
      if (isRefresh) {
        this._refreshFailure = failure;
      }
      throw failure;
    });
  }
}
