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
  overrides: [
    {
      // TODO: classic components are being converted to Glimmer in #530, which
      // rewrites these templates. Fix these rules there and drop this override
      // once that has landed.
      files: ['app/components/**/*.hbs'],
      rules: {
        'no-implicit-this': false,
        'no-curly-component-invocation': false,
        'require-valid-alt-text': false,
        'no-invalid-interactive': false,
        'link-rel-noopener': false,
        'link-href-attributes': false,
        'no-inline-styles': false,
        'no-negated-condition': false,
        'table-groups': false,
        'no-unused-block-params': false,
        'simple-unless': false,
        'no-nested-interactive': false,
        'no-invalid-meta': false,
        'no-duplicate-attributes': false,
      },
    },
  ],
};
