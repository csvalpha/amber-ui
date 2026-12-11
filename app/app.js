import Application from '@ember/application';
import Resolver from 'ember-resolver';
import { extendResolver } from 'ember-can';
import loadInitializers from 'ember-load-initializers';
import config from 'amber-ui/config/environment';
import * as Sentry from '@sentry/ember';
import { setConfig } from 'ember-basic-dropdown/config';
import '@warp-drive/ember/install';
import './font-awesome';

// Only set in tests, see config/environment.js
setConfig({ rootElement: config.APP.rootElement });

if (config.environment === 'production') {
  Sentry.init(config.sentry);
}

export default class App extends Application {
  modulePrefix = config.modulePrefix;
  podModulePrefix = config.podModulePrefix;
  Resolver = extendResolver(Resolver);
}

loadInitializers(App, config.modulePrefix);
