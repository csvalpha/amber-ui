import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { click, fillIn, render, triggerEvent } from '@ember/test-helpers';
import Service from '@ember/service';
import hbs from 'htmlbars-inline-precompile';

class StoreStub extends Service {
  calls = [];

  query(type, params) {
    this.calls.push([type, params]);
    return Promise.resolve([
      { fullName: 'Nieuw Lid' },
      { fullName: 'Ander Lid' },
    ]);
  }
}

module('Rendering | Component | photo-tags', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    this.owner.register('service:store', StoreStub);
    this.store = this.owner.lookup('service:store');
    this.set('photo', { amountOfTags: 0, tags: [] });
  });

  test('it searches current members by default', async function (assert) {
    await render(
      hbs`<PhotoTags::PhotoTags @model={{this.photo}}><img alt='' width='100' height='100' /></PhotoTags::PhotoTags>`
    );

    await click('img');
    assert.dom('.photo-tag--new').exists();
    assert.dom('.photo-tag--new input[type=checkbox]').isNotChecked();
    assert.deepEqual(this.store.calls, [], 'no users are loaded up front');

    await fillIn('.ember-power-select-search-input', 'Lid');

    assert.deepEqual(this.store.calls, [
      [
        'user',
        {
          filter: { group: 'Leden', search: 'Lid' },
          sort: 'first_name',
          page: { size: 20 },
        },
      ],
    ]);
    assert.dom('.ember-power-select-option').exists({ count: 2 });
    assert.dom('.ember-power-select-option').hasText('Nieuw Lid');
  });

  test('it does not tag the only user a search finds without a click', async function (assert) {
    const created = [];
    this.store.query = () => Promise.resolve([{ fullName: 'Nieuw Lid' }]);
    this.store.createRecord = (type, { taggedUser }) => {
      created.push(taggedUser.fullName);
      return { save: () => Promise.resolve() };
    };
    this.set('photo', { amountOfTags: 0, tags: [], reload() {} });
    await render(
      hbs`<PhotoTags::PhotoTags @model={{this.photo}}><img alt='' width='100' height='100' /></PhotoTags::PhotoTags>`
    );

    await click('img');
    await fillIn('.ember-power-select-search-input', 'Nieuw');
    assert.deepEqual(created, []);

    await click('.ember-power-select-option');
    assert.deepEqual(created, ['Nieuw Lid']);
  });

  test('it shows an error when the users can not be loaded', async function (assert) {
    this.store.query = () => Promise.reject(new Error('500'));
    await render(
      hbs`<PhotoTags::PhotoTags @model={{this.photo}}><img alt='' width='100' height='100' /></PhotoTags::PhotoTags>`
    );

    await click('img');
    await fillIn('.ember-power-select-search-input', 'Lid');
    assert
      .dom('.ember-power-select-option')
      .hasText('Gebruikers laden mislukt.');

    await click('.photo-tag--new input[type=checkbox]');
    await fillIn('.ember-power-select-search-input', 'Oud');
    assert
      .dom('.ember-power-select-option')
      .hasText('Gebruikers laden mislukt.');
  });

  test('it searches all users when old members are included', async function (assert) {
    await render(
      hbs`<PhotoTags::PhotoTags @model={{this.photo}}><img alt='' width='100' height='100' /></PhotoTags::PhotoTags>`
    );

    await click('img');
    const checkbox = this.element.querySelector(
      '.photo-tag--new input[type=checkbox]'
    );
    checkbox.checked = true;
    await triggerEvent(checkbox, 'change');
    await fillIn('.ember-power-select-search-input', 'Oud');

    assert.deepEqual(this.store.calls, [
      [
        'user',
        { filter: { search: 'Oud' }, sort: 'first_name', page: { size: 20 } },
      ],
    ]);
  });
});
