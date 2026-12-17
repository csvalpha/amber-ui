import { Response } from 'miragejs';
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
  });

  test('it hides the committee without groups that allow declarations', async function (assert) {
    this.server.get('/groups', () => ({ data: [] }));
    this.model = this.store.createRecord('declaration');
    await render(
      hbs`<Declarations::Form @model={{this.model}} @onSubmit={{this.noop}} />`
    );

    assert.dom('.ember-power-select-trigger').doesNotExist();
  });

  test('it hides the committee when the groups can not be loaded', async function (assert) {
    this.server.get('/groups', () => new Response(400));
    this.model = this.store.createRecord('declaration');
    await render(
      hbs`<Declarations::Form @model={{this.model}} @onSubmit={{this.noop}} />`
    );

    assert.dom('.ember-power-select-trigger').doesNotExist();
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
