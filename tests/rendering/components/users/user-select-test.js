import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import {
  click,
  fillIn,
  render,
  settled,
  waitFor,
  waitUntil,
} from '@ember/test-helpers';
import Service from '@ember/service';
import hbs from 'htmlbars-inline-precompile';

const ANNA = { fullName: 'Anna de Vries' };
const ANNE = { fullName: 'Anne Jansen' };

// Returns the users whose name contains the search term
class StoreStub extends Service {
  users = [ANNA, ANNE];

  query(type, { filter }) {
    return Promise.resolve(
      this.users.filter((user) => user.fullName.includes(filter.search))
    );
  }
}

module('Rendering | Component | users/user-select', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    this.owner.register('service:store', StoreStub);
    this.chosen = [];
    this.onChange = (user) => this.chosen.push(user);
  });

  test('it picks the only user a search finds', async function (assert) {
    await render(hbs`<Users::UserSelect @onChange={{this.onChange}} />`);

    await click('.ember-power-select-trigger');
    await fillIn('.ember-power-select-search-input', 'Anna');

    assert.deepEqual(this.chosen, [ANNA]);
    assert.dom('.ember-power-select-dropdown').doesNotExist();
  });

  test('it lets you choose when a search finds more users', async function (assert) {
    await render(hbs`<Users::UserSelect @onChange={{this.onChange}} />`);

    await click('.ember-power-select-trigger');
    await fillIn('.ember-power-select-search-input', 'Ann');

    assert.deepEqual(this.chosen, []);
    assert.dom('.ember-power-select-option').exists({ count: 2 });
  });

  test('it picks nothing when a search finds no one', async function (assert) {
    await render(hbs`<Users::UserSelect @onChange={{this.onChange}} />`);

    await click('.ember-power-select-trigger');
    await fillIn('.ember-power-select-search-input', 'Piet');

    assert.deepEqual(this.chosen, []);
    assert
      .dom('.ember-power-select-option')
      .hasText('Geen gebruikers gevonden');
  });

  test('it does not pick the only user when autoSelect is off', async function (assert) {
    await render(
      hbs`<Users::UserSelect @onChange={{this.onChange}} @autoSelect={{false}} />`
    );

    await click('.ember-power-select-trigger');
    await fillIn('.ember-power-select-search-input', 'Anna');

    assert.deepEqual(this.chosen, []);
    assert.dom('.ember-power-select-option').exists({ count: 1 });

    await click('.ember-power-select-option');
    assert.deepEqual(this.chosen, [ANNA]);
  });

  test('it says so when a search fails, until a search works again', async function (assert) {
    const store = this.owner.lookup('service:store');
    const query = store.query;
    store.query = () => Promise.reject(new Error('500'));
    await render(hbs`<Users::UserSelect @onChange={{this.onChange}} />`);

    await click('.ember-power-select-trigger');
    await fillIn('.ember-power-select-search-input', 'Ann');
    assert
      .dom('.ember-power-select-option')
      .hasText('Gebruikers laden mislukt.');

    store.query = query;
    await fillIn('.ember-power-select-search-input', 'Piet');
    assert
      .dom('.ember-power-select-option')
      .hasText('Geen gebruikers gevonden');
  });

  module('with a search that is still running', function (hooks) {
    hooks.beforeEach(async function () {
      let answer;
      let asked = false;
      this.owner.lookup('service:store').query = () => {
        asked = true;
        return new Promise((resolve) => (answer = () => resolve([ANNA])));
      };
      this.answer = async () => {
        answer();
        await settled();
      };
      this.shown = true;
      await render(
        hbs`{{#if this.shown}}<Users::UserSelect @onChange={{this.onChange}} />{{/if}}`
      );
      await click('.ember-power-select-trigger');
      await waitFor('.ember-power-select-search-input');
      await fillIn('.ember-power-select-search-input', 'Anna');
      await waitUntil(() => asked);
    });

    test('it picks the user when nothing changed', async function (assert) {
      await this.answer();
      assert.deepEqual(this.chosen, [ANNA]);
    });

    test('it picks nothing after the input is emptied', async function (assert) {
      await fillIn('.ember-power-select-search-input', '');
      await this.answer();
      assert.deepEqual(this.chosen, []);
    });

    test('it picks nothing after the select is closed', async function (assert) {
      await click('.ember-power-select-trigger');
      assert.dom('.ember-power-select-dropdown').doesNotExist();
      await this.answer();
      assert.deepEqual(this.chosen, []);
    });

    test('it picks nothing after the select is removed', async function (assert) {
      this.set('shown', false);
      await this.answer();
      assert.deepEqual(this.chosen, []);
    });
  });
});
