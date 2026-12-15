'use strict';

const proxyPath = '/sidekiq';

module.exports = function (app) {
  // For options, see:
  // https://github.com/sagemathinc/http-proxy-3
  let proxy = require('http-proxy-3').createProxyServer({});

  proxy.on('error', function (err, req, res) {
    console.error(err, req.url);
    res.writeHead(503);
    res.end();
  });

  app.use(proxyPath, function (req, res) {
    req.url = req.originalUrl;
    proxy.web(req, res, { target: 'http://localhost:3000' });
  });
};
