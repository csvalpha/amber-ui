export function initialize(instance) {
  const intl = instance.lookup('service:intl');
  const localStorage = instance.lookup('service:local-storage');
  const locale = localStorage.getItem('locale');
  if (intl.locales.includes(locale)) {
    intl.setLocale(locale);
  }
}

export default {
  name: 'intl',
  // Translations are added by @ember-intl/v1-compat
  after: 'load-translations',
  initialize,
};
