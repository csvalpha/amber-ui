'use strict';

module.exports = {
  extends: 'recommended',
  rules: {
    'no-bare-strings': false,
    'block-indentation': 2,
    // We use <meta> elements in the body for schema.org microdata, so only
    // forbid the other default elements.
    'no-forbidden-elements': ['error', ['script', 'html', 'head', 'body']],
  },
};
