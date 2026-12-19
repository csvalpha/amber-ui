/* eslint-disable camelcase -- the API payloads use snake_case keys */
import Service from '@ember/service';
import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { click, fillIn, render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

function collection(overrides = {}) {
  return {
    id: '5',
    maxUserAmount: 200,
    importTotal: 450,
    cappedTotal: 400,
    carryOverTotal: 50,
    sepaFileCount: 2,
    saved: [],
    rolledBack: false,
    errors: { errorsFor: () => [] },
    async save() {
      this.saved.push(this.maxUserAmount);
    },
    rollbackAttributes() {
      this.rolledBack = true;
    },
    ...overrides,
  };
}

module('Integration | Component | debit/collection-cap', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    this.owner.lookup('service:intl').setLocale('nl');
    this.requests = [];
    this.response = {
      ok: true,
      json: async () => ({
        cap: '150.0',
        capped_total: '300.0',
        carry_over_total: '150.0',
        sepa_file_count: 1,
      }),
    };
    const testContext = this;
    this.owner.register(
      'service:fetch',
      class extends Service {
        async fetch(url) {
          testContext.requests.push(url);
          return testContext.response;
        }
      }
    );
    this.flashes = [];
    this.owner.register(
      'service:flash-notice',
      class extends Service {
        sendSuccess(message) {
          testContext.flashes.push(message);
        }
      }
    );
  });

  test('it shows the totals for the current cap', async function (assert) {
    this.collection = collection();
    await render(hbs`<Debit::CollectionCap @collection={{this.collection}} />`);

    assert.dom(this.element).includesText('€ 450,00');
    assert.dom(this.element).includesText('€ 400,00');
    assert.dom(this.element).includesText('€ 50,00');
    assert.dom('#collection-cap').hasValue('200');
  });

  test('it suggests a cap for one file fewer than now', async function (assert) {
    this.collection = collection({ sepaFileCount: 2 });
    await render(hbs`<Debit::CollectionCap @collection={{this.collection}} />`);

    assert.dom('.form-text').includesText('1 bestand(en)');
    await click('.btn-secondary');

    assert.deepEqual(this.requests, [
      '/debit/collections/5/suggested_cap?files=1',
    ]);
    assert.dom('#collection-cap').hasValue('150');
    assert.dom('.alert-info').includesText('€ 150,00');
    assert.dom('.alert-info').includesText('1 bestand(en)');
    assert.dom('.alert-info').includesText('€ 300,00');
  });

  test('it does not save an empty cap', async function (assert) {
    this.collection = collection();
    await render(hbs`<Debit::CollectionCap @collection={{this.collection}} />`);

    await fillIn('#collection-cap', '');
    await click('.btn-primary');

    assert.deepEqual(this.collection.saved, []);
    assert.strictEqual(this.collection.maxUserAmount, 200);
    assert.dom('.alert-danger').includesText('tussen € 0,01 en € 200');
  });

  test('typing another cap hides the suggestion', async function (assert) {
    this.collection = collection({ sepaFileCount: 2 });
    await render(hbs`<Debit::CollectionCap @collection={{this.collection}} />`);

    await click('.btn-secondary');
    assert.dom('.alert-info').exists();
    await fillIn('#collection-cap', '120');

    assert.dom('.alert-info').doesNotExist();
  });

  test('the cap can not be changed while a request is pending', async function (assert) {
    let resolve;
    this.response = new Promise((done) => (resolve = done));
    this.collection = collection({ sepaFileCount: 2 });
    await render(hbs`<Debit::CollectionCap @collection={{this.collection}} />`);

    const suggesting = click('.btn-secondary');
    await new Promise((done) => setTimeout(done));
    assert.dom('#collection-cap').isDisabled();
    resolve({ ok: false, json: async () => ({ errors: [] }) });
    await suggesting;

    assert.dom('#collection-cap').isNotDisabled();
  });

  test('it offers no suggestion with one file', async function (assert) {
    this.collection = collection({ sepaFileCount: 1 });
    await render(hbs`<Debit::CollectionCap @collection={{this.collection}} />`);

    assert.dom('.btn-secondary').doesNotExist();
    assert.dom('.form-text').doesNotExist();
  });

  test('it shows why no cap can be suggested', async function (assert) {
    this.response = {
      ok: false,
      json: async () => ({
        errors: [{ title: 'past met geen enkel plafond' }],
      }),
    };
    this.collection = collection();
    await render(hbs`<Debit::CollectionCap @collection={{this.collection}} />`);

    await click('.btn-secondary');

    assert.dom('.alert-danger').hasText('past met geen enkel plafond');
  });

  test('it saves the cap', async function (assert) {
    this.collection = collection();
    await render(hbs`<Debit::CollectionCap @collection={{this.collection}} />`);

    await fillIn('#collection-cap', '120.5');
    await click('.btn-primary');

    assert.deepEqual(this.collection.saved, [120.5]);
    assert.deepEqual(this.flashes, ['Plafond opgeslagen']);
  });

  test('it shows the validation error when saving fails', async function (assert) {
    this.collection = collection({
      async save() {
        throw new Error('invalid');
      },
      errors: {
        errorsFor: () => [
          { message: 'moet kleiner dan of gelijk aan 200 zijn' },
        ],
      },
    });
    await render(hbs`<Debit::CollectionCap @collection={{this.collection}} />`);

    await fillIn('#collection-cap', '150');
    await click('.btn-primary');

    assert
      .dom('.alert-danger')
      .hasText('moet kleiner dan of gelijk aan 200 zijn');
    assert.true(this.collection.rolledBack);
  });
});
