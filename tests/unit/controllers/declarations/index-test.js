import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Controller | declarations/index', function (hooks) {
  setupTest(hooks);

  test('statusOptions contains every status', function (assert) {
    const controller = this.owner.lookup('controller:declarations/index');
    assert.deepEqual(
      controller.statusOptions.map((option) => option.value),
      ['pending', 'approved', 'partially_paid', 'paid', 'rejected']
    );
    assert.strictEqual(
      controller.statusOptions.find((option) => option.value === 'paid').label,
      'Uitbetaald'
    );
  });

  test('fiscalYearOptions lists the current fiscal year and the four before it', function (assert) {
    const controller = this.owner.lookup('controller:declarations/index');
    const today = new Date();
    const current =
      today.getMonth() >= 7 ? today.getFullYear() : today.getFullYear() - 1;

    assert.strictEqual(controller.fiscalYearOptions.length, 5);
    assert.deepEqual(controller.fiscalYearOptions[0], {
      value: String(current),
      label: `${current}/${current + 1}`,
    });
    assert.strictEqual(
      controller.fiscalYearOptions[4].value,
      String(current - 4)
    );
  });

  test('setFiscalYear filters and goes back to the first page', function (assert) {
    const controller = this.owner.lookup('controller:declarations/index');
    controller.page = 3;

    controller.setFiscalYear({ target: { value: '2025' } });
    assert.strictEqual(controller.fiscalYear, '2025');
    assert.strictEqual(controller.page, 1);

    controller.setFiscalYear({ target: { value: '' } });
    assert.strictEqual(controller.fiscalYear, null);
  });

  test('setStatus filters and goes back to the first page', function (assert) {
    const controller = this.owner.lookup('controller:declarations/index');
    controller.page = 3;

    controller.setStatus({ target: { value: 'approved' } });
    assert.strictEqual(controller.status, 'approved');
    assert.strictEqual(controller.page, 1);

    controller.setStatus({ target: { value: '' } });
    assert.strictEqual(controller.status, null);
  });
});
