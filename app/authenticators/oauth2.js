import OAuth2PasswordGrant from 'ember-simple-auth/authenticators/oauth2-password-grant';
import ENV from 'amber-ui/config/environment';

export default class OAuth2Authenticator extends OAuth2PasswordGrant {
  static id = 'oauth2';

  serverTokenEndpoint = `${ENV.api.hostname}/oauth/token`;
  serverTokenRevocationEndpoint = `${ENV.api.hostname}/oauth/revoke`;
  clientId = ENV.clientId;

  // Public wrapper, used by the session service to refresh an expired token.
  // On success the authenticator updates the session data itself.
  refreshAccessToken(expiresIn, refreshToken, scope) {
    return this._refreshAccessToken(expiresIn, refreshToken, scope);
  }
}
