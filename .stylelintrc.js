'use strict';

module.exports = {
  extends: [
    // Standard configuration
    'stylelint-config-standard',
    // Configuration based on https://sass-guidelin.es
    'stylelint-config-sass-guidelines',
    // Concentric order of declarations based on http://rhodesmill.org/brandon/2011/concentric-css/
    './.stylelintrc.order.js',
  ],
  rules: {
    'annotation-no-unknown': [true, { ignoreAnnotations: ['default'] }],
    'at-rule-no-unknown': null, // use scss/at-rule-no-unknown instead
    'import-notation': 'string',
    'max-nesting-depth': 3,
    'no-descending-specificity': null,
    'scss/at-rule-no-unknown': null,
    'scss/dollar-variable-colon-space-after': null,
    'selector-class-pattern': null,
    // These rules do not understand Sass functions and interpolation, e.g.
    // shade-color($link-color, 30%) or (max-width: #{map-get($grid-breakpoints, md)})
    'media-query-no-invalid': null,
    'value-no-invalid': null,
    // Our styles and Bootstrap use @import, moving to the sass:map/sass:color
    // module system is a separate change
    'scss/no-global-function-names': null,
  },
};
