import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Route | declarations/declaration/index', function (hooks) {
  setupTest(hooks);

  test('it exists', function (assert) {
    const route = this.owner.lookup('route:declarations/declaration/index');
    assert.ok(route);
  });

  test('another declaration starts without the error and booking number of the previous one', function (assert) {
    const route = this.owner.lookup('route:declarations/declaration/index');
    const controller = {
      model: { id: '3' },
      errorMessage: 'Boeken mislukt',
      missingMandate: true,
      bookingNumberInput: '2026-0142',
    };

    route.setupController(controller, { id: '4' });

    assert.strictEqual(controller.errorMessage, null);
    assert.false(controller.missingMandate);
    assert.strictEqual(controller.bookingNumberInput, null);
  });

  test('the same declaration keeps its booking number', function (assert) {
    const route = this.owner.lookup('route:declarations/declaration/index');
    const model = { id: '3' };
    const controller = { model, bookingNumberInput: '2026-0142' };

    route.setupController(controller, model);

    assert.strictEqual(controller.bookingNumberInput, '2026-0142');
  });
});
