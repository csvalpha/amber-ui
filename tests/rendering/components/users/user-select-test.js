import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { click, fillIn, render } from '@ember/test-helpers';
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
});
