'use strict';

const EmberApp = require('ember-cli/lib/broccoli/ember-app');
const MomentLocalesPlugin = require('moment-locales-webpack-plugin');

module.exports = function (defaults) {
  let app = new EmberApp(defaults, {
    // Add options here
    tests: process.env.EMBER_ENV === 'test',
    sassOptions: {
      includePaths: ['node_modules'],
      // Bootstrap 5.3 uses deprecated Sass (global color functions, the old
      // if() syntax), which Dart Sass warns about on every build. Only silence
      // warnings from dependencies, so warnings from app styles still show.
      quietDeps: true,
      // app.scss can't move from @import to @use while Bootstrap 5.3 needs
      // @import. Remove both after upgrading to Bootstrap 6 (which needs
      // ember-bootstrap support).
      silenceDeprecations: ['import'],
    },
    sourcemaps: {
      enabled: true,
      extensions: ['js'],
    },

    autoImport: {
      webpack: {
        resolve: {
          alias: {
            // ember-bootstrap imports a file that @ember/test-helpers 5 no longer
            // has. It is only a fallback in a try/catch, so resolve it to nothing.
            '@ember/test-helpers/dom/get-root-element': false,
          },
        },
        plugins: [
          new MomentLocalesPlugin({
            localesToKeep: ['nl'],
          }),
        ],
      },
    },

    babel: {
      plugins: [...require('ember-cli-code-coverage').buildBabelPlugin()],
      sourceMaps: 'inline',
    },

    'ember-bootstrap': {
      bootstrapVersion: 5,
      importBootstrapCSS: false,
      insertEmberWormholeElementToDom: false,
    },

    'ember-simple-auth': {
      useSessionSetupMethod: true,
    },

    // WarpDrive build config: deprecations the app has resolved. Setting one to
    // false removes the deprecated code path, so using it fails in tests.
    emberData: {
      deprecations: {
        // The store service no longer extends EmberObject
        DEPRECATE_STORE_EXTENDS_EMBER_OBJECT: false,
        // Reactivity comes from `import '@warp-drive/ember/install'` in app.js
        DEPRECATE_TRACKING_PACKAGE: false,
        // pluralize comes from @warp-drive/utilities/string
        DEPRECATE_EMBER_INFLECTOR: false,
        // Request methods are opted into explicitly in services/store.js
        ENABLE_LEGACY_REQUEST_METHODS: false,
      },
    },

    fingerprint: {
      // A service worker needs a fixed URL: a page from before a deploy would
      // ask for a hashed file that is gone
      exclude: ['sw.js'],
      extensions: ['js', 'css', 'png', 'jpg', 'gif', 'map', 'svg'],
      replaceExtensions: ['html', 'css', 'js', 'json'],
    },
  });

  // Use `app.import` to add additional libraries to the generated
  // output files.
  //
  // If you need to use different assets in different
  // environments, specify an object as the first parameter. That
  // object's keys should be the environment name and the values
  // should be the asset to use in that environment.
  //
  // If the library that you are including contains AMD or ES6
  // modules that you would like to import into your application
  // please specify an object with the list of modules as keys
  // along with the exports of each module as its value.
  app.import('vendor/message-bus.js');
  app.import('vendor/shims.js');

  return app.toTree();
};
