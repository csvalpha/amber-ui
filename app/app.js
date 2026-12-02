import Application from '@ember/application';
import Resolver from 'ember-resolver';
import loadInitializers from 'ember-load-initializers';
import config from 'amber-ui/config/environment';
import * as Sentry from '@sentry/ember';
import './font-awesome';

if (config.environment === 'production') {
  Sentry.init(config.sentry);
}

export default class App extends Application {
  modulePrefix = config.modulePrefix;
  podModulePrefix = config.podModulePrefix;
  Resolver = Resolver;
}

loadInitializers(App, config.modulePrefix);
