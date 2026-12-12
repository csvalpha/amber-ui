import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Route | debit/collections/collection/sepa', function (hooks) {
  setupTest(hooks);

  test('it exists', function (assert) {
    const route = this.owner.lookup('route:debit/collections/collection/sepa');
    assert.ok(route);
  });

  test('it saves the file and redirects back to the collection', async function (assert) {
    const route = this.owner.lookup('route:debit/collections/collection/sepa');
    const calls = [];
    const blob = new Blob(['zip']);
    route.modelFor = () => ({ id: '5', get: () => 'Incasso' });
    route.fetch = { fetch: async () => ({ ok: true, blob: async () => blob }) };
    route.fileSaver = {
      saveFileAs: (...args) => calls.push(['save', ...args]),
    };
    route.router = {
      transitionTo: (...args) => calls.push(['transition', ...args]),
    };

    await route.model();

    assert.deepEqual(calls, [
      ['save', 'Incasso.zip', blob, 'application/zip'],
      ['transition', 'debit.collections.collection', '5'],
    ]);
  });
});
