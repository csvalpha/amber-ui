import ModelSaveUtil from 'amber-ui/utils/model-save';
import { module, test } from 'qunit';

module('Unit | Utility | model-save', function () {
  test('a double click destroys the record once', async function (assert) {
    const util = new ModelSaveUtil({ onSuccess: () => assert.step('success') });
    const model = { destroyRecord: async () => assert.step('destroy') };

    util.destroyModel(model);
    util.destroyModel(model);
    await Promise.resolve();
    await Promise.resolve();

    assert.verifySteps(['destroy', 'success']);
  });

  test('destroying can be tried again after an error', async function (assert) {
    const util = new ModelSaveUtil({ onError: () => assert.step('error') });
    const model = {
      destroyRecord: async () => {
        assert.step('destroy');
        throw new Error('offline');
      },
    };

    util.destroyModel(model);
    await new Promise((resolve) => setTimeout(resolve));
    util.destroyModel(model);
    await new Promise((resolve) => setTimeout(resolve));

    assert.verifySteps(['destroy', 'error', 'destroy', 'error']);
  });
});
