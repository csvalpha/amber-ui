import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { click, render, triggerEvent } from '@ember/test-helpers';
import Service from '@ember/service';
import hbs from 'htmlbars-inline-precompile';

class StoreStub extends Service {
  calls = [];

  findAll(type) {
    this.calls.push(['findAll', type]);
    return Promise.resolve([
      { fullName: 'Oud Lid' },
      { fullName: 'Nieuw Lid' },
    ]);
  }

  query(type, params) {
    this.calls.push(['query', type, params]);
    return Promise.resolve([{ fullName: 'Nieuw Lid' }]);
  }
}

module('Rendering | Component | photo-tags', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    this.owner.register('service:store', StoreStub);
    this.store = this.owner.lookup('service:store');
    this.set('photo', { amountOfTags: 0, tags: [] });
  });

  test('it only loads current members by default', async function (assert) {
    await render(
      hbs`<PhotoTags::PhotoTags @model={{this.photo}}><img alt='' width='100' height='100' /></PhotoTags::PhotoTags>`
    );

    await click('img');

    assert.dom('.photo-tag--new').exists();
    assert.dom('.photo-tag--new input[type=checkbox]').isNotChecked();
    assert.deepEqual(this.store.calls, [
      ['query', 'user', { filter: { group: 'Leden' } }],
    ]);
  });

  test('it loads all users when old members are included', async function (assert) {
    await render(
      hbs`<PhotoTags::PhotoTags @model={{this.photo}}><img alt='' width='100' height='100' /></PhotoTags::PhotoTags>`
    );

    await click('img');
    const checkbox = this.element.querySelector(
      '.photo-tag--new input[type=checkbox]'
    );
    checkbox.checked = true;
    await triggerEvent(checkbox, 'change');

    assert.deepEqual(this.store.calls, [
      ['query', 'user', { filter: { group: 'Leden' } }],
      ['findAll', 'user'],
    ]);
  });
});
