'use strict';

// To use it create some files under `mocks/`
// e.g. `server/mocks/ember-hamsters.js`
//
// module.exports = function(app) {
//   app.get('/ember-hamsters', function(req, res) {
//     res.send('hello');
//   });
// };

module.exports = function (app) {
  const { globSync } = require('glob');
  // dotRelative keeps the leading `./`, so require() resolves the files
  // relative to this directory instead of looking for a package.
  const options = { cwd: __dirname, dotRelative: true };
  const mocks = globSync('./mocks/**/*.js', options).map(require);
  const proxies = globSync('./proxies/**/*.js', options).map(require);

  // Log proxy requests
  const morgan = require('morgan');
  app.use(morgan('dev'));

  mocks.forEach((route) => route(app));
  proxies.forEach((route) => route(app));
};
