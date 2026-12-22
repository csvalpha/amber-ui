import { service } from '@ember/service';
import BaseSessionService from 'ember-simple-auth/services/session';
import Configuration from 'ember-simple-auth/configuration';
import ApplicationSessionStore from 'amber-ui/session-stores/application';
import OAuth2Authenticator from 'amber-ui/authenticators/oauth2';
import { tracked } from '@glimmer/tracking';
import { isNone } from '@ember/utils';
import { debug } from '@ember/debug';
import ENV from 'amber-ui/config/environment';
import * as Sentry from '@sentry/ember';

// Refresh the access token before a request when it expires within this time
const ACCESS_TOKEN_MIN_VALIDITY = 30 * 1000;

export default class SessionService extends BaseSessionService {
  @service intl;
  @service localStorage;
  @service fetch;
  @service store;
  @tracked currentUser;

  // ember-simple-auth 9 no longer looks up session, store and authenticators
  // through the resolver; they are created here (useResolver: false in config).
  createConfiguration(owner) {
    const ENV = owner.resolveRegistration('config:environment');
    return Configuration.load({
      ...ENV['ember-simple-auth'],
      rootURL: ENV.rootURL || ENV.baseURL,
    });
  }

  createSessionStore(owner) {
    // In tests the default ephemeral store is used
    return ENV.environment === 'test'
      ? super.createSessionStore(owner)
      : new ApplicationSessionStore(owner);
  }

  createAuthenticators(owner) {
    // Kept so that the access token can be refreshed on demand. This runs in
    // the base constructor, so it must not be declared as a class field.
    this.oauth2Authenticator = new OAuth2Authenticator(owner);
    return [this.oauth2Authenticator];
  }

  get accessToken() {
    return this.data.authenticated.access_token;
  }

  // ember-simple-auth refreshes the access token with a timer shortly before
  // it expires. That timer does not fire while a (phone) browser has the tab
  // asleep, and when the refresh fails (for example because the device is
  // still offline after waking up) it is never retried. The session then
  // stays authenticated with an expired token and every API request fails
  // with a 401. So check the token before each request as well.
  async ensureValidAccessToken() {
    if (!this.isAuthenticated) {
      return;
    }

    const expiresAt = this.data.authenticated.expires_at;
    if (expiresAt && expiresAt - Date.now() < ACCESS_TOKEN_MIN_VALIDITY) {
      await this.refreshAccessToken();
    }
  }

  // Requests the API for a new access token with the refresh token. Requests
  // made at the same time share one refresh, because the API accepts each
  // refresh token only once.
  refreshAccessToken() {
    if (!this._accessTokenRefresh) {
      const data = this.data.authenticated;
      this._accessTokenRefresh = this.oauth2Authenticator
        .refreshAccessToken(data.expires_in, data.refresh_token, data.scope)
        .finally(() => {
          this._accessTokenRefresh = null;
        });
    }

    return this._accessTokenRefresh;
  }

  async handleAuthentication() {
    // Load the user before redirecting, so the permission checks of the page
    // the user tried to open (the attempted transition) can pass
    try {
      await this.loadUser();
    } catch (err) {
      if (err.name !== 'AbortError') {
        await this.invalidate();
        return;
      }
    }

    super.handleAuthentication(...arguments);
  }

  async loadUser() {
    if (this.session.isAuthenticated) {
      // Set the local back to dutch, to prevent mixed languages
      this.intl.setLocale('nl');
      this.localStorage.setItem('locale', 'nl');

      // Load user
      let user = await this.store.query('user', {
        me: true,
        include: 'user_permissions',
      });
      await user[0].permissions; // Load the permissions
      // Abilities based on group membership (like editing an activity or
      // article of your group) read the current memberships synchronously,
      // so load them before any route checks access. The API refuses them
      // (403) for users who are not in Leden or Oud-leden, such as admin
      // accounts; those users must still be able to log in.
      try {
        await user[0].memberships;
      } catch (err) {
        debug(`Could not load the current user's memberships: ${err}`);
      }
      this.currentUser = user[0];
      Sentry.setUser({ id: this.currentUser?.id });
    }
  }

  hasPermission(permissionName) {
    const hasPermission =
      !isNone(this.currentUser) &&
      this.currentUser.hasPermission(permissionName);
    if (!hasPermission) {
      debug(
        `Current user does not have permission '${permissionName}'`,
        !ENV.APP.LOG_ACCESS_CONTROL || hasPermission,
        { id: 'amber-ui.session.no-permission' }
      );
    }

    return hasPermission;
  }
}
