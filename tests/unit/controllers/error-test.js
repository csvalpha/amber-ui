import Service from '@ember/service';
import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { settled } from '@ember/test-helpers';

module('Unit | Controller | error', function (hooks) {
  setupTest(hooks);

  function controllerWith(owner, model) {
    const controller = owner.lookup('controller:error');
    controller.model = model;
    return controller;
  }

  test('it shows the static website when the backend is unavailable', function (assert) {
    const controller = controllerWith(this.owner, {
      errors: [{ status: 503 }],
    });

    assert.strictEqual(controller.status, '503');
    assert.true(controller.showStatic);
    assert.notOk(controller.showNotFound);
  });

  test('it shows not found for a 404 adapter error', function (assert) {
    const controller = controllerWith(this.owner, {
      isAdapterError: true,
      errors: [{ status: '404' }],
    });

    assert.true(controller.showNotFound);
    assert.false(controller.showStatic);
  });

  test('it shows the error message for other errors', function (assert) {
    const controller = controllerWith(this.owner, {
      errors: [{ status: '500' }],
    });

    assert.false(controller.showStatic);
    assert.notOk(controller.showNotFound);
    assert.strictEqual(
      controller.message,
      'Oh nee, de server is stuk! Geef de ICT-commissie even de tijd om dit op te lossen.'
    );
  });

  test('it has no status without errors', function (assert) {
    const controller = controllerWith(this.owner, {});

    assert.strictEqual(controller.status, undefined);
    assert.strictEqual(
      controller.message,
      'Er is iets mis gegaan. Probeer het later opnieuw.'
    );
  });

  for (const status of ['502', '503']) {
    test(`it sends no warning for a ${status}`, async function (assert) {
      const warnings = [];
      this.owner.register(
        'service:flash-notice',
        class extends Service {
          sendWarning(message) {
            warnings.push(message);
          }
        }
      );

      controllerWith(this.owner, { errors: [{ status }] });
      await settled();

      assert.deepEqual(warnings, []);
    });
  }
});
