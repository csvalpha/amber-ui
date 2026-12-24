import config from 'amber-ui/config/environment';
import Route from '@ember/routing/route';
import { service } from '@ember/service';

export default class AppRoute extends Route {
  @service intl;
  @service moment;
  @service router;
  @service session;

  constructor() {
    super(...arguments);

    this.router.on('routeDidChange', () => {
      if (!config.googleAnalytics) {
        return;
      }

      if (typeof gtag === 'undefined') {
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () {
          window.dataLayer.push(arguments);
        };

        window.gtag('js', new Date());
      }

      /* eslint-disable camelcase */
      window.gtag('config', config.googleAnalytics.webPropertyId, {
        page_path: this.router.currentURL,
      });
      /* eslint-enable camelcase */
    });
  }

  async beforeModel() {
    await this.session.setup();
    this.moment.setLocale('nl');
    this.intl.setLocale(['nl']);
    return this.session.loadUser();
  }
}
