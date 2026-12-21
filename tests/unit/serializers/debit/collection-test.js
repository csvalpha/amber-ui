import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Serializer | debit/collection', function (hooks) {
  setupTest(hooks);

  hooks.beforeEach(function () {
    this.store = this.owner.lookup('service:store');
  });

  test('sends only the attributes the API accepts', function (assert) {
    const collection = this.store.createRecord('debit/collection', {
      name: 'Incasso',
      importFile: 'data:text/csv;base64,abc',
      maxUserAmount: 150,
      pendingDeclarationCredits: [],
      importTotal: 300,
      cappedTotal: 250,
      carryOverTotal: 50,
      sepaFileCount: 2,
      finalizedAt: new Date(),
    });

    const { attributes } = collection.serialize().data;

    assert.deepEqual(Object.keys(attributes).sort(), [
      'date',
      'import_file',
      'max_user_amount',
      'name',
    ]);
    assert.strictEqual(attributes.max_user_amount, 150);
  });

  test('leaves out an empty cap, so the API uses its default', function (assert) {
    const collection = this.store.createRecord('debit/collection', {
      name: 'Incasso',
    });

    const { attributes } = collection.serialize().data;

    assert.notOk('max_user_amount' in attributes);
    assert.strictEqual(attributes.name, 'Incasso');
  });
});
