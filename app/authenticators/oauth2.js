import OAuth2PasswordGrant from 'ember-simple-auth/authenticators/oauth2-password-grant';
import ENV from 'amber-ui/config/environment';

export default class OAuth2Authenticator extends OAuth2PasswordGrant {
  static id = 'oauth2';

  // OAuth has no API version
  serverTokenEndpoint = `${ENV.api.host}/oauth/token`;
  serverTokenRevocationEndpoint = `${ENV.api.host}/oauth/revoke`;
  clientId = ENV.clientId;
}
