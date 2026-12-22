# AI Dev Guide - AMBER UI

## Env
Ember 7.4 LTS (Octane), ember-cli 7.4 (classic build), ember-data 5.8 (WarpDrive), Node 26 (`.nvmrc`, `node:26` image in `Dockerfile`), Yarn 4.19 (`.yarn/releases`)
Container: `development-environment-alpha-1` (same as AMBER API and SOFIA)
Path in container: `~/amber-ui`
Shell: Must use `/bin/bash -l` for PATH, then load Node 26 with nvm (the container's default Node is older)
Port: 4200 (app), 7357 (testem), 7020 (live reload)
API: amber-api v1 (JSON:API) via `/api/v1` (proxied), SOFIA at http://localhost:5000

Run: enter container, `cd ~/amber-ui`, `nvm use`, `ember s`, open http://localhost:4200
CMD: `docker exec -it development-environment-alpha-1 /bin/bash -l -c "source ~/.nvm/nvm.sh && cd ~/amber-ui && nvm use && yarn <cmd>"`
Direct: Enter container, `cd ~/amber-ui`, `nvm use`, then run `yarn <cmd>` / `ember <cmd>`
First time on Node 26: `nvm install && npm install --global yarn@1.22.22` (Node 25+ has no corepack; Yarn 1 hands over to Yarn 4 in `.yarn/releases`), then `yarn install`

## Rules
1. Follow existing patterns
2. Tests for everything you add or change (coverage is reported to Codecov)
3. Follow ESLint, ember-template-lint and Stylelint or document exception with reason
4. Keep it simple: convention over configuration
5. Don't add packages unless they have real benefit (student-maintained, avoid bloat)
6. Octane only: Glimmer components, native classes, `@tracked`, `@action`, `@service`
7. No deprecations: the test log must stay free of deprecations from app code
8. Don't over-abstract: write code inline where it is used; add a util, service or base class only when several places share real logic

## Linting
ESLint 10 flat config: `eslint.config.mjs`, based on the ember-cli classic app blueprint (eslint:recommended, ember/recommended, warp-drive/recommended, prettier, qunit/recommended for tests, n for node files)
Prettier: `.prettierrc.js` → `singleQuote: true`
Errors: camelcase (properties: always), lines-between-class-members (except single line), ember/no-array-prototype-extensions
Off with `TODO: activate this`: ember/no-runloop, qunit/require-expect, warp-drive legacy store/import rules
Templates: `.template-lintrc.js` extends recommended, `no-bare-strings` off, several rules off with `TODO: activate those`
SCSS: `.stylelintrc.js` (standard + sass-guidelines), max-nesting-depth 3, concentric property order (`.stylelintrc.order.js`)
Exceptions: Must explain why in a comment in the config file

## Structure
Models: `app/models/**/*.js` extend `Model` from `@ember-data/model`
Adapters/serializers: `app/adapters/*.js`, `app/serializers/*.js` (JSON:API, snake_case keys and namespaced types for amber-api)
Store: `app/services/store.js` (see "How the store works")
Other requests: `this.fetch.fetch/post/patch(path)` from `app/services/fetch.js` (native fetch with the API host, token and a test waiter), check `response.status` yourself
Screen size: `this.media.isMobile` from `app/services/media.js` (breakpoints in `app/breakpoints.js`, `setBreakpoint` from `tests/helpers/media` in tests)
Abilities: `app/abilities/**/*.js` extend `Ability` from `ember-can` (permissions from amber-api)
Routes: `app/routes/**` extend `AuthenticatedRoute` / `ApplicationRoute` from `amber-ui/routes/application/application`
Controllers: `app/controllers/**`, index pages extend `FilterableAndSortableController`
Templates: `app/templates/**/*.hbs`
Components: `app/components/**` Glimmer (`.js` + `.hbs`), forms use `ModelForm::*` inputs
Utils: `app/utils/*.js` (plain functions)
Translations: `translations/nl.yaml` + `translations/en.yaml` (ember-intl, keep both in sync)
Styles: `app/styles/**/*.scss` (Bootstrap 5 via ember-bootstrap)
Mock API: `mirage/` (models, factories, serializers, scenarios) with Faker
Tests: `tests/unit/**` (models, abilities, routes, controllers, services, utils, transforms), `tests/integration/components/**`, `tests/rendering/components/**`, `tests/acceptance/**` (smoke)

## How the store works
- The store is built with `useLegacyStore` from `@warp-drive/legacy` (`linksMode: false, legacyRequests: true`): requests go through the adapters and serializers, and `store.findRecord/findAll/query/queryRecord` work without deprecations.
- `restoreDeprecatedModelRequestBehaviors(Model)` in the same file opts records into `save()`, `reload()` and `destroyRecord()`.
- Reactivity comes from `import '@warp-drive/ember/install'` in `app/app.js`.
- WarpDrive deprecations the app has resolved are set to `false` in `emberData.deprecations` in `ember-cli-build.js`. That removes the deprecated code path, so using it fails in tests. Add a flag there when you resolve the next one.
- Index pages use `store.queryPaged(modelName, params)`: it maps `page`/`perPage` to `page[number]`/`page[size]` and sets `meta.totalPages` and `meta.page`.
- The adapter maps `search` to `filter[search]`; `store.query('user', { me: true })` asks for the current user.
- Don't use `store.request` with the `legacy-compat` builders: they are deprecated too. Moving off adapters/serializers is a separate migration.

## Model Template
```js
// app/models/model-name.js
import Model, { attr, belongsTo, hasMany } from '@ember-data/model';

export default class ModelName extends Model {
  // Attributes
  @attr('string') title;
  @attr('date') createdAt;
  @attr('boolean', { defaultValue: false }) publiclyVisible;

  // Relations (always set async and inverse)
  @belongsTo('user', { async: true, inverse: null }) author;
  @hasMany('item', { async: true, inverse: 'modelName' }) items;

  // Getters
  get isPublished() {
    return this.status === 'published';
  }

  // Methods
  isOwner(user) {
    return user.id === this.author.get('id');
  }
}
```

## Ability Template
```js
// app/abilities/model-name.js
import { isNone } from '@ember/utils';
import { service } from '@ember/service';
import { Ability } from 'ember-can';

export default class ModelName extends Ability {
  @service session;

  get canShow() {
    return this.session.hasPermission('model_name.read');
  }

  get canCreate() {
    return this.session.hasPermission('model_name.create');
  }

  get canEdit() {
    return (
      this.session.hasPermission('model_name.update') ||
      this.isOwner(this.model)
    );
  }

  get canDestroy() {
    return this.session.hasPermission('model_name.destroy');
  }

  isOwner(record) {
    const { currentUser } = this.session;
    return !isNone(currentUser) && record.isOwner(currentUser);
  }
}
```
Usage: `this.abilities.can('edit model-name', model)` in JS, `{{#if (can 'edit model-name' @model)}}` in templates

## Route Template
```js
// app/routes/model-names/index.js
import { AuthenticatedRoute } from 'amber-ui/routes/application/application';

export default class ModelNamesIndexRoute extends AuthenticatedRoute {
  queryParams = { page: { refreshModel: true } };

  get pageActions() {
    return [
      {
        link: 'model-names.new',
        title: 'Nieuw item',
        icon: 'plus',
        canAccess: this.abilities.can('create model-names'),
      },
    ];
  }

  canAccess() {
    return this.abilities.can('show model-names');
  }

  model(params) {
    return this.store.queryPaged('model-name', params);
  }
}

// app/routes/model-names/new.js
import { AuthenticatedRoute } from 'amber-ui/routes/application/application';

export default class ModelNamesNewRoute extends AuthenticatedRoute {
  breadcrumb = { title: 'Item aanmaken' };

  canAccess() {
    return this.abilities.can('create model-names');
  }

  model() {
    return this.store.createRecord('model-name');
  }

  deactivate() {
    super.deactivate();
    this.controller.model?.rollbackAttributes();
  }
}
```
`canAccess()` without args runs in `beforeModel`, `canAccess(model)` runs in `afterModel`. Never more than 1 argument.
Public pages extend `ApplicationRoute` instead of `AuthenticatedRoute`.
Register new routes in `app/router.js`.

## Page Templates
Every resource uses the same set of pages (see `articles` as the reference). Page actions (new, edit, delete buttons) come from `pageActions` on the route and render in the navbar through `<EmberWormhole @to='navbar-wormhole'>`.

| Page | Route | Controller extends | Template |
|---|---|---|---|
| index | `model-names/index` | `controllers/application/filterable-and-sortable` | `PageActionsButtons` + `FilterBar` in the wormhole, a grid of `Cards::*`, `PageNumbers` |
| show | `model-names/model-name/index` | `Controller` | `PageActionsButtons` in the wormhole, the `Cards::*` card, extra cards |
| new | `model-names/new` | the edit controller or `controllers/application/new` | `PageActionsButtons` in the wormhole, `Forms::ModelNameForm` |
| edit | `model-names/model-name/edit` | `controllers/application/edit` | same `Forms::ModelNameForm` as new |
| destroy | `model-names/model-name/destroy` | `controllers/application/destroy` | confirm card with `destroyModel` / `cancel` buttons |

```hbs
{{! app/templates/model-names/index.hbs }}
<EmberWormhole @to='navbar-wormhole'>
  <PageActionsButtons @pageActions={{this.pageActions}}>
    <FilterBar
      @class='col-12 col-md'
      @filter={{this.search}}
      @setFilter={{this.setSearch}}
      @sortedAttribute={{this.sortedAttribute}}
      @setSortedAttribute={{this.setSortedAttribute}}
      @sortableAttributes={{this.sortableAttributes}}
      @sortedAscending={{this.sortedAscending}}
      @setSortedAscending={{this.setSortedAscending}}
      @enter={{this.selectFirstItem}}
    />
  </PageActionsButtons>
</EmberWormhole>

<div class='row'>
  {{#each @model as |modelName|}}
    <div class='col-md-6'>
      <LinkTo @route='model-names.model-name' @model={{modelName.id}}>
        <Cards::ModelNameCard @modelName={{modelName}} />
      </LinkTo>
    </div>
  {{/each}}
</div>

<div class='row justify-content-center'>
  <PageNumbers @info={{this.model.meta}} />
</div>
```

```js
// app/controllers/model-names/index.js
import FilterableAndSortableController from 'amber-ui/controllers/application/filterable-and-sortable';
import { tracked } from '@glimmer/tracking';

export default class ModelNamesIndexController extends FilterableAndSortableController {
  @tracked sortedAttribute = 'created_at';
  @tracked sortedAscending = false;

  queryParams = ['search', 'sort', 'page'];
  routeOnEnter = 'model-names.model-name';
  sortableAttributes = [{ value: 'title', label: 'Titel' }];
}
```

Forms are a component in `app/components/forms/` used by both new and edit. Inputs are `ModelForm::*` (`TextInput`, `TextareaInput`, `MdInput`, `CheckboxInput`, `SelectInput`, `DateInput`, `DatetimeInput`, `FileInput`, `RadioGroup`, `CheckboxGroup`); they take `@model`, `@property`, `@label` and show the model's validation errors. End with `ModelForm::FormActions` (submit button plus error list).
```hbs
{{! app/components/forms/model-name-form.hbs }}
<div class='card'>
  <div class='card-header'>
    <h5>{{if @model.isNew 'Item aanmaken' 'Item wijzigen'}}</h5>
  </div>
  <div class='card-body'>
    <form {{on 'submit' (prevent-default @onSubmit)}}>
      <ModelForm::TextInput @model={{@model}} @property='title' @label='Titel' />
      <ModelForm::MdInput @model={{@model}} @property='content' @label='Inhoud' />

      <ModelForm::FormActions @errors={{@model.errors}} @errorMessage={{@errorMessage}}>
        <button {{on 'click' @onCancel}} type='button' class='btn btn-default'>Annuleren</button>
      </ModelForm::FormActions>
    </form>
  </div>
</div>
```

```js
// app/controllers/model-names/model-name/edit.js
import EditController from 'amber-ui/controllers/application/edit';

export default class ModelNameEditController extends EditController {
  successTransitionTarget = 'model-names.model-name';
}

// app/controllers/model-names/model-name/destroy.js
import DestroyController from 'amber-ui/controllers/application/destroy';

export default class ModelNameDestroyController extends DestroyController {
  successTransitionTarget = 'model-names';
  cancelTransitionTarget = 'model-names.model-name';
}
```
The base controllers save/destroy through `utils/model-save.js`, show a flash notice and transition to `successTransitionTarget` / `cancelTransitionTarget`; set `successMessage` / `cancelMessage` to change the notice.

## Test Template (Ability)
```js
// tests/unit/abilities/model-name-test.js
import Service from '@ember/service';
import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

function setupSession(owner, { id = '1', permissions = [] } = {}) {
  owner.register(
    'service:session',
    class extends Service {
      isAuthenticated = true;
      currentUser = { id };
      hasPermission(name) {
        return permissions.includes(name);
      }
    }
  );
}

module('Unit | Ability | model-name', function (hooks) {
  setupTest(hooks);

  test('a user with update permission can edit', function (assert) {
    setupSession(this.owner, { permissions: ['model_name.update'] });
    const ability = this.owner.lookup('ability:model-name');
    ability.model = { isOwner: () => false };
    assert.true(ability.canEdit);
  });
});
```

## Test Template (Component)
```js
// tests/integration/components/model-name/card-test.js
import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module('Integration | Component | model-name/card', function (hooks) {
  setupRenderingTest(hooks);

  test('it renders the title', async function (assert) {
    await render(hbs`<ModelName::Card @title='title' />`);
    assert.dom(this.element).hasText('title');
  });
});
```

## Test Template (Store / requests)
Use Mirage and answer with the JSON:API that amber-api sends (snake_case keys, API type names).
```js
// tests/unit/services/store-test.js
import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';

module('Unit | Service | store', function (hooks) {
  setupTest(hooks);
  setupMirage(hooks);

  test('findRecord goes through the adapter and serializer', async function (assert) {
    this.server.get('/articles/:id', (schema, request) => ({
      data: {
        id: request.params.id,
        type: 'articles',
        attributes: { title: 'Title', publicly_visible: true },
      },
    }));

    const store = this.owner.lookup('service:store');
    const article = await store.findRecord('article', '1');

    assert.true(article.publiclyVisible);
  });
});
```

## Mirage Factory Template
```js
// mirage/factories/model-name.js
import { Factory } from 'miragejs';
import { faker } from '@faker-js/faker';

export default Factory.extend({
  title: faker.lorem.sentence,
  content: faker.lorem.paragraph,
  createdAt() {
    return faker.date.past();
  },
});
```
Add a matching `mirage/models/model-name.js`, a route in `mirage/config.js` and seed it in `mirage/scenarios/default.js` if needed.

## Test What
Models: getters, helper methods (`isOwner`, status flags), computed values
Abilities: every `can*` getter, with and without permission, owner vs non-owner, per status
Routes: exists, `canAccess`, model hook, `pageActions`
Controllers: actions, query params, tracked state
Components: rendering with args, actions/callbacks, conditional UI
Store/adapters/serializers: requests through Mirage (URL, params, payload mapping, save/reload/destroy)
Utils: every branch

## Commands
Serve: `ember s`
Test all (lint + tests): `yarn test`
Tests only: `yarn test:ember` or `ember test`
Test filter: `ember test --filter "Ability | declaration"`
Test watch: `ember test --server` (or browse http://localhost:4200/tests)
Coverage: `COVERAGE=true ember test`
Deprecations: `CI=true ember test > /tmp/test.log 2>&1; grep -oE "DEPRECATION: [^\"]{0,120}" /tmp/test.log | sort | uniq -c`
Lint: `yarn lint`
Lint fix: `yarn lint:fix`
Lint parts: `yarn lint:js`, `yarn lint:hbs`, `yarn lint:scss`
Generate: `ember g component name`, `ember g route name`, `ember g model name`
Build: `yarn build` (production)

## Docker Commands
Enter: `docker exec -it development-environment-alpha-1 /bin/bash -l` then `cd ~/amber-ui && source ~/.nvm/nvm.sh && nvm use`
Start env: from your own `development-environment` checkout, run `docker compose -f docker-compose.development.yml up -d`
Run cmd: `docker exec -it development-environment-alpha-1 /bin/bash -l -c "source ~/.nvm/nvm.sh && cd ~/amber-ui && nvm use && yarn lint"`
Git Bash on Windows: prefix with `MSYS_NO_PATHCONV=1`, else `/bin/bash` is rewritten to a Windows path
Logs: `docker logs development-environment-alpha-1`
`node_modules` is a Docker volume: run `yarn install` inside the container, not on the host

## Dependency workarounds
Temporary fixes needed for `use-ember-modules` / Ember 7. Remove each one when its upstream fix ships.
- `resolutions["ember-ref-bucket/ember-cli-htmlbars"]`: ember-ref-bucket 5 (pulled in by ember-bootstrap 6.7) depends on ember-cli-htmlbars 6, which breaks the build with `use-ember-modules`. ember-ref-bucket 6 drops it but is breaking, and ember-bootstrap only supports it from 7.0 ([ember-bootstrap#2270](https://github.com/ember-bootstrap/ember-bootstrap/pull/2270)). Remove after upgrading to ember-bootstrap 7.
- `.yarn/patches/ember-auto-import-npm-2.13.2-*.patch` (via `resolutions["ember-auto-import"]`): ember-auto-import 2.13.x rewrites `@ember/*` imports in v2 addons to `ember-source/@ember/...` and then externalizes them when the addon does not depend on `ember-source`, so the app fails at boot with `Could not find module ember-source/@ember/runloop/index.js`. The patch stops externalizing `ember-source`. Related upstream: [ember-auto-import#683](https://github.com/embroider-build/ember-auto-import/issues/683). Remove once a release fixes it; to bump ember-auto-import, change the version in the resolution and run `yarn patch ember-auto-import` again.
- `.yarn/patches/@warp-drive-legacy-npm-5.9.1-fetch-without-id.patch` (via `resolutions["@warp-drive/legacy"]`): in production builds, loading a hasMany that contains a new record next to records that are not loaded yet also fetches the new record. It has no id, so the request becomes an unfiltered index such as `GET /form/responses`. Debug builds (so also the tests) do not have the bug. The resolution pins `@warp-drive/legacy`: when bumping the WarpDrive packages, check if `fetchDataIfNeededForIdentifier` still mutates `options.reload`; if so, change the version in the resolution and run `yarn patch @warp-drive/legacy` again, otherwise remove the patch.
- `eslint.config.mjs` wraps `@babel/eslint-parser` 7 to add `scopeManager.addGlobals()`, which ESLint 10 calls and the parser's old eslint-scope lacks (crash: `scopeManager.addGlobals is not a function`). @babel/eslint-parser 8 has it but needs Babel 8, which ember-cli-babel does not support yet (#1131). Remove the wrapper when moving to Babel 8.

## Key Packages
ember-data / WarpDrive (`@warp-drive/legacy`, `@warp-drive/ember`), ember-simple-auth (OAuth2 with amber-api), ember-can, ember-intl, ember-bootstrap, ember-concurrency, ember-power-select, ember-file-upload, ember-cli-mirage, ember-moment, Font Awesome, Sentry

## Pitfalls
- Don't use `docker exec ... yarn ...` without `/bin/bash -l` and `nvm use` (PATH, Node version and working dir issues)
- Don't skip tests or lint, CI runs `lint:hbs`, `lint:js`, `lint:scss` and `test:ember` separately
- Don't write classic components, actions hashes, `EmberObject.extend` or new `@computed`
- Don't import from `'ember'` (deprecated barrel) or `inject` from `@ember/service` (use `service`)
- Don't use array prototype extensions (`firstObject`, `sortBy`, `findBy`, `mapBy`, `pushObject`, `toArray`, `.get()` on arrays): `EXTEND_PROTOTYPES` is off, use native array methods
- Don't leave `async`/`inverse` out of `@belongsTo` / `@hasMany`
- Don't duplicate permission logic, put it in an ability and use `can`
- Don't forget `rollbackAttributes()` in `deactivate` of new/edit routes
- Don't add a translation key to only one of `nl.yaml` / `en.yaml`
- Use single quotes in JS and templates (Prettier + template lint)
- Use attribute names in camelCase, the serializer maps them to snake_case for amber-api
- Keep logic out of templates, use getters on the component/model
- Don't wrap one-liners in a helper (e.g. `isInvalidResponse(response)`): write `response.status === 422`; a helper used by one file stays private in that file
- Mock a DELETE in Mirage with `new Response(204)`, not `{}` (an empty object is not valid JSON:API)
