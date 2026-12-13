/**
 * Based on the eslint.config.mjs of the ember-cli 7.4 classic app blueprint
 * (@ember-tooling/classic-build-app-blueprint).
 *
 * Debugging:
 *   https://eslint.org/docs/latest/use/configure/debug
 *  ----------------------------------------------------
 *
 *   Print a file's calculated configuration
 *
 *     npx eslint --print-config path/to/file.js
 *
 *   Inspecting the config
 *
 *     npx eslint --inspect-config
 *
 */
import globals from 'globals';
import js from '@eslint/js';

import ember from 'eslint-plugin-ember/recommended';
import WarpDrive from 'eslint-plugin-warp-drive/recommended';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import qunit from 'eslint-plugin-qunit';
import n from 'eslint-plugin-n';

import babelParser from '@babel/eslint-parser';

/**
 * ESLint 10 asks the parser's scope manager to add the configured globals
 * through `scopeManager.addGlobals()`. @babel/eslint-parser 7 ships an older
 * eslint-scope without that method, and @babel/eslint-parser 8 needs Babel 8,
 * which ember-cli-babel does not support yet. Until then, add the method the
 * same way eslint-scope 9 does (GlobalScope#__addVariables).
 * TODO: remove this and use babelParser directly with @babel/eslint-parser 8.
 */
function addGlobals(names) {
  const globalScope = this.globalScope;
  const namesSet = new Set(names);

  for (const name of names) {
    globalScope.__defineGeneric(
      name,
      globalScope.set,
      globalScope.variables,
      null,
      null
    );
  }

  globalScope.through = globalScope.through.filter((reference) => {
    const variable = globalScope.set.get(reference.identifier.name);

    if (!namesSet.has(reference.identifier.name)) {
      return true;
    }

    reference.resolved = variable;
    variable.references.push(reference);
    return false;
  });

  globalScope.implicit.variables = globalScope.implicit.variables.filter(
    (variable) => {
      if (!namesSet.has(variable.name)) {
        return true;
      }

      globalScope.implicit.set.delete(variable.name);
      return false;
    }
  );

  globalScope.implicit.left = globalScope.implicit.left.filter(
    (reference) => !namesSet.has(reference.identifier.name)
  );
}

const babelParserWithAddGlobals = {
  meta: { name: 'babel-eslint-parser-with-add-globals' },
  parseForESLint(code, options) {
    const result = babelParser.parseForESLint(code, options);
    result.scopeManager.addGlobals ??= addGlobals;
    return result;
  },
};

const esmParserOptions = {
  ecmaFeatures: { modules: true },
  ecmaVersion: 'latest',
  requireConfigFile: false,
  babelOptions: {
    plugins: [
      ['@babel/plugin-proposal-decorators', { decoratorsBeforeExport: true }],
    ],
  },
};

export default [
  js.configs.recommended,
  ember.configs.base,
  ember.configs.gjs,
  ...WarpDrive,
  // Runs prettier as a lint rule and turns off conflicting rules
  // (includes eslint-config-prettier).
  eslintPluginPrettierRecommended,
  /**
   * Ignores must be in their own object
   * https://eslint.org/docs/latest/use/configure/ignore
   */
  {
    ignores: [
      'dist/',
      'tmp/',
      'vendor/',
      'node_modules/',
      'coverage/',
      '.yarn/',
    ],
  },
  /**
   * https://eslint.org/docs/latest/use/configure/configuration-files#configuring-linter-options
   */
  {
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
    },
  },
  {
    files: ['**/*.js'],
    languageOptions: {
      parser: babelParserWithAddGlobals,
    },
  },
  {
    files: ['**/*.{js,gjs}'],
    languageOptions: {
      parserOptions: esmParserOptions,
      globals: {
        ...globals.browser,
      },
    },
    rules: {
      // TODO: activate this. Added to the recommended config of
      // eslint-plugin-ember 12, the existing code still uses @ember/runloop.
      'ember/no-runloop': 'off',
      'ember/no-array-prototype-extensions': 'error',
      // TODO: activate these. Added by eslint-plugin-warp-drive's recommended
      // config; the app still uses the legacy store APIs (findRecord, query,
      // save, ...) and the ember-data import paths everywhere.
      'warp-drive/no-legacy-imports': 'off',
      'warp-drive/no-legacy-request-patterns': 'off',
      'warp-drive/no-external-request-patterns': 'off',
      camelcase: ['error', { properties: 'always' }],
      'lines-between-class-members': [
        'error',
        'always',
        { exceptAfterSingleLine: true },
      ],
    },
  },
  {
    ...qunit.configs.recommended,
    files: ['tests/**/*-test.{js,gjs}'],
    plugins: {
      qunit,
    },
  },
  {
    // TODO: activate this. Rule added to the recommended config of
    // eslint-plugin-qunit 8 that the existing tests do not follow yet.
    files: ['tests/**/*.js'],
    rules: {
      'qunit/require-expect': 'off',
    },
  },
  /**
   * CJS node files
   */
  {
    ...n.configs['flat/recommended-script'],
    files: [
      '**/*.cjs',
      'config/**/*.js',
      'server/**/*.js',
      'testem.js',
      'testem*.js',
      '.prettierrc.js',
      '.stylelintrc.js',
      '.stylelintrc.order.js',
      '.template-lintrc.js',
      'ember-cli-build.js',
    ],
    plugins: {
      n,
    },

    languageOptions: {
      sourceType: 'script',
      ecmaVersion: 'latest',
      globals: {
        ...globals.node,
      },
    },
  },
  /**
   * ESM node files
   */
  {
    ...n.configs['flat/recommended-module'],
    files: ['**/*.mjs'],
    plugins: {
      n,
    },

    languageOptions: {
      sourceType: 'module',
      ecmaVersion: 'latest',
      parserOptions: esmParserOptions,
      globals: {
        ...globals.node,
      },
    },
  },
];
