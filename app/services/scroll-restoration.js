import Service, { service } from '@ember/service';
import { scheduleOnce } from '@ember/runloop';

const MAX_ATTEMPTS = 100; // about 1.5 seconds of animation frames

// Scrolls to the top after a transition, and back to where the user was when
// they go back or forward in the history. Positions are stored per history
// entry, by the uuid that Ember's history location puts in history.state.
export default class ScrollRestorationService extends Service {
  @service router;

  positions = new Map();
  key = null;
  frame = null;

  constructor() {
    super(...arguments);
    this.router.on('routeWillChange', this.savePosition);
    this.router.on('routeDidChange', this.scheduleRestore);
  }

  willDestroy() {
    super.willDestroy(...arguments);
    this.router.off('routeWillChange', this.savePosition);
    this.router.off('routeDidChange', this.scheduleRestore);
    window.cancelAnimationFrame(this.frame);
  }

  // Runs before the URL changes, so `key` is still the entry being left.
  savePosition = () => {
    if (this.key) {
      this.positions.set(this.key, { x: window.scrollX, y: window.scrollY });
    }
  };

  scheduleRestore = () => {
    scheduleOnce('render', this, this.restorePosition);
  };

  restorePosition() {
    this.key = window.history.state?.uuid ?? null;
    const position = this.positions.get(this.key) ?? { x: 0, y: 0 };
    this.scrollTo(position);
  }

  // The page may still be rendering, so wait until it is high enough.
  scrollTo({ x, y }, attempt = 0) {
    window.cancelAnimationFrame(this.frame);
    this.frame = window.requestAnimationFrame(() => {
      const height = document.documentElement.scrollHeight;
      if (height - window.innerHeight >= y || attempt >= MAX_ATTEMPTS) {
        window.scrollTo(x, y);
      } else {
        this.scrollTo({ x, y }, attempt + 1);
      }
    });
  }
}
