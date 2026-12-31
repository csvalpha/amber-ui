import ENV from 'amber-ui/config/environment';

export default {
  name: 'service-worker',

  initialize() {
    let testing = ENV.environment === 'test'; // Do not register service worker in tests
    if (!testing && 'serviceWorker' in navigator) {
      // Register service worker for PWA
      // The site works without it, so a failure (offline, a crawler, a browser
      // that blocks service workers) is not an error
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  },
};
