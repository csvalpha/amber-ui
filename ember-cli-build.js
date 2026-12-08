'use strict';

const EmberApp = require('ember-cli/lib/broccoli/ember-app');
const MomentLocalesPlugin = require('moment-locales-webpack-plugin');

module.exports = function (defaults) {
  let app = new EmberApp(defaults, {
    // Add options here
    tests: process.env.EMBER_ENV === 'test',
    sassOptions: { includePaths: ['node_modules'] },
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
    },

    'ember-composable-helpers': {
      only: ['has-next', 'next'],
    },

    'ember-simple-auth': {
      useSessionSetupMethod: true,
    },

    emberData: {
      deprecations: {
        // The store service no longer extends EmberObject
        DEPRECATE_STORE_EXTENDS_EMBER_OBJECT: false,
      },
    },

    fingerprint: {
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
