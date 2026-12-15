import Service from '@ember/service';
import { tracked } from '@glimmer/tracking';
import config from 'amber-ui/config/environment';
import breakpoints from 'amber-ui/breakpoints';

// Tracks which of the breakpoints in app/breakpoints.js match the window.
// Tests start on 'desktop', so they do not depend on the browser size; use
// setBreakpoint from tests/helpers/media to change it.
export default class MediaService extends Service {
  @tracked matches = [];

  queries = [];

  constructor() {
    super(...arguments);

    if (config.environment === 'test') {
      this.setBreakpoint('desktop');
      return;
    }

    this.queries = Object.entries(breakpoints).map(([name, query]) => ({
      name,
      list: window.matchMedia(query),
    }));
    this.queries.forEach(({ list }) =>
      list.addEventListener('change', this.update)
    );
    this.update();
  }

  get isMobile() {
    return this.matches.includes('mobile');
  }

  get isTablet() {
    return this.matches.includes('tablet');
  }

  get isDesktop() {
    return this.matches.includes('desktop');
  }

  update = () => {
    this.matches = this.queries
      .filter(({ list }) => list.matches)
      .map(({ name }) => name);
  };

  setBreakpoint(name) {
    this.matches = [name];
  }

  willDestroy() {
    super.willDestroy(...arguments);
    this.queries.forEach(({ list }) =>
      list.removeEventListener('change', this.update)
    );
  }
}
