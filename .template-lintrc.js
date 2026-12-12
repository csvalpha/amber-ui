'use strict';

module.exports = {
  extends: 'recommended',
  rules: {
    'no-bare-strings': false,
    'block-indentation': 2,
    // We use <meta> elements in the body for schema.org microdata, so only
    // forbid the other default elements.
    // TODO: activate those. Rules added to `recommended` in ember-template-lint 7
    // that the existing templates do not follow yet.
    'no-builtin-form-components': false,
    'no-at-ember-render-modifiers': false,
    'require-presentational-children': false,
    'no-scope-outside-table-headings': false,
    'require-context-role': false,
    // Already in `recommended`; listed so it is clear that raw HTML must go
    // through the `sanitize-html` helper instead of `{{{ }}}`.
    'no-triple-curlies': 'error',
    'no-forbidden-elements': ['error', ['script', 'html', 'head', 'body']],
  },
};
