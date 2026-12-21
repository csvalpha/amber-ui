import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module(
  'Unit | Controller | debit/collections/collection/edit',
  function (hooks) {
    setupTest(hooks);

    test('submit saves the collection with its transactions', async function (assert) {
      const controller = this.owner.lookup(
        'controller:debit/collections/collection/edit'
      );
      let saved = false;
      controller.model = {
        saveWithTransactions: async () => (saved = true),
      };
      controller.modelSaveUtil = {
        onSuccess: () => assert.step('success'),
        onError: () => assert.step('error'),
      };

      // The prevent-default helper calls it without the event
      await controller.submit();

      assert.true(saved);
      assert.verifySteps(['success']);
    });

    test('submit reports a failed save', async function (assert) {
      const controller = this.owner.lookup(
        'controller:debit/collections/collection/edit'
      );
      controller.model = {
        saveWithTransactions: async () => {
          throw new Error('Er is 1 transactie niet juist opgeslagen');
        },
      };
      controller.modelSaveUtil = {
        onSuccess: () => assert.step('success'),
        onError: () => assert.step('error'),
      };

      await controller.submit();

      assert.verifySteps(['error']);
    });
  }
);
