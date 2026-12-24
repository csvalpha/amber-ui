import { Response } from 'miragejs';
import Service from '@ember/service';
import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { click, fillIn, render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module('Integration | Component | declarations/form', function (hooks) {
  setupRenderingTest(hooks);
  setupMirage(hooks);

  hooks.beforeEach(function () {
    this.groupRequests = [];
    this.server.get('/groups', (schema, request) => {
      this.groupRequests.push(request.queryParams);
      return {
        data: [{ id: '4', type: 'groups', attributes: { name: 'Barcie' } }],
      };
    });
    this.store = this.owner.lookup('service:store');
    this.noop = () => {};
  });

  test('it lets a member pick a committee that allows declarations', async function (assert) {
    this.model = this.store.createRecord('declaration');
    await render(
      hbs`<Declarations::Form @model={{this.model}} @onSubmit={{this.noop}} />`
    );

    assert.strictEqual(
      this.groupRequests[0]['filter[declarations_allowed]'],
      'true'
    );
    await click('.ember-power-select-trigger');
    await click('.ember-power-select-option');

    assert.strictEqual(this.model.belongsTo('group').id(), '4');
    assert.dom('.ember-power-select-selected-item').hasText('Barcie');
    assert
      .dom('[data-test-declaration-group] .ember-power-select-trigger')
      .hasAttribute('aria-labelledby', 'declaration-group-label');
  });

  test('it hides the committee without groups that allow declarations', async function (assert) {
    this.server.get('/groups', () => ({ data: [] }));
    this.model = this.store.createRecord('declaration');
    await render(
      hbs`<Declarations::Form @model={{this.model}} @onSubmit={{this.noop}} />`
    );

    assert.dom('.ember-power-select-trigger').doesNotExist();
  });

  test('a committee that no longer allows declarations can still be removed', async function (assert) {
    this.server.get('/groups', () => ({ data: [] }));
    this.model = this.store.push({
      data: {
        id: '1',
        type: 'declaration',
        attributes: { status: 'pending' },
        relationships: { group: { data: { id: '7', type: 'group' } } },
      },
      included: [
        { id: '7', type: 'group', attributes: { name: 'Oude commissie' } },
      ],
    });
    await render(
      hbs`<Declarations::Form @model={{this.model}} @onSubmit={{this.noop}} />`
    );

    assert.dom('.ember-power-select-selected-item').hasText('Oude commissie');
    await click('.ember-power-select-clear-btn');

    assert.strictEqual(this.model.belongsTo('group').id(), null);
  });

  test('it hides the committee when the groups can not be loaded', async function (assert) {
    this.server.get('/groups', () => new Response(400));
    this.model = this.store.createRecord('declaration');
    await render(
      hbs`<Declarations::Form @model={{this.model}} @onSubmit={{this.noop}} />`
    );

    assert.dom('.ember-power-select-trigger').doesNotExist();
  });

  function setupTreasurer(owner) {
    owner.register(
      'service:session',
      class extends Service {
        isAuthenticated = true;
        // The adapter reads the token from it
        data = { authenticated: {} };
        hasPermission(name) {
          return name === 'declaration.update';
        }
      }
    );
  }

  test('the treasurer can declare for another member, the only match is picked', async function (assert) {
    setupTreasurer(this.owner);
    let params = null;
    this.server.get('/users', (schema, request) => {
      params = request.queryParams;
      return {
        data: [{ id: '9', type: 'users', attributes: { first_name: 'Anna' } }], // eslint-disable-line camelcase
      };
    });
    this.model = this.store.createRecord('declaration');
    await render(
      hbs`<Declarations::Form @model={{this.model}} @onSubmit={{this.noop}} />`
    );

    assert
      .dom('[data-test-declaration-user] .ember-power-select-trigger')
      .hasAttribute('aria-labelledby', 'declaration-user-label');
    assert.strictEqual(params, null, 'no users are loaded up front');
    await click('[data-test-declaration-user] .ember-power-select-trigger');
    await fillIn('.ember-power-select-search-input', 'Ann');

    assert.strictEqual(this.model.belongsTo('user').id(), '9');
    assert
      .dom('.ember-power-select-dropdown')
      .doesNotExist('the dropdown closes');
    assert.strictEqual(params['filter[search]'], 'Ann');
    assert.strictEqual(params['page[size]'], '20');
  });

  test('the member can not be changed on an existing declaration', async function (assert) {
    setupTreasurer(this.owner);
    this.model = this.store.push({
      data: { id: '1', type: 'declaration', attributes: { status: 'pending' } },
    });
    await render(
      hbs`<Declarations::Form @model={{this.model}} @onSubmit={{this.noop}} />`
    );

    assert.dom('[data-test-declaration-user]').doesNotExist();
  });

  test('a member can only declare for themselves', async function (assert) {
    this.model = this.store.createRecord('declaration');
    await render(
      hbs`<Declarations::Form @model={{this.model}} @onSubmit={{this.noop}} />`
    );

    assert.dom('[data-test-declaration-user]').doesNotExist();
  });

  test('it always asks to cross off rows Alpha does not pay', async function (assert) {
    this.model = this.store.createRecord('declaration');
    await render(
      hbs`<Declarations::Form @model={{this.model}} @onSubmit={{this.noop}} />`
    );

    assert.dom('[data-test-cross-off-notice]').includesText('Streep die');
    await click('[data-test-input="paidByAlpha"]');
    assert.dom('[data-test-cross-off-notice]').exists();
    await click('#declaration-receipt-missing');
    assert.dom('[data-test-cross-off-notice]').exists();
  });

  test('it sets the remarks and paid by Alpha', async function (assert) {
    this.model = this.store.createRecord('declaration');
    await render(
      hbs`<Declarations::Form @model={{this.model}} @onSubmit={{this.noop}} />`
    );

    await fillIn('textarea', 'Voor de borrel');
    await click('[data-test-input="paidByAlpha"]');

    assert.strictEqual(this.model.remarks, 'Voor de borrel');
    assert.true(this.model.paidByAlpha);
  });

  test('paid by Alpha can only change while pending', async function (assert) {
    this.model = this.store.push({
      data: {
        id: '1',
        type: 'declaration',
        attributes: { status: 'approved', paidByAlpha: false },
      },
    });
    await render(
      hbs`<Declarations::Form @model={{this.model}} @onSubmit={{this.noop}} />`
    );

    assert.dom('[data-test-input="paidByAlpha"]').isDisabled();
  });
});
