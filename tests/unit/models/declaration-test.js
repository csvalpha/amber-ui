import { run } from '@ember/runloop';
import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

let declaration;

module('Unit | Model | declaration', function (hooks) {
  setupTest(hooks);

  hooks.beforeEach(function () {
    declaration = run(() =>
      this.owner.lookup('service:store').createRecord('declaration')
    );
  });

  test('statusLabel', function (assert) {
    run(() => declaration.setProperties({ status: 'partially_paid' }));
    assert.strictEqual(declaration.statusLabel, 'Gedeeltelijk uitbetaald');
  });

  test('statusLabel for a declaration paid by Alpha', function (assert) {
    run(() => declaration.setProperties({ status: 'paid', paidByAlpha: true }));
    assert.strictEqual(declaration.statusLabel, 'Betaald door Alpha');

    run(() => declaration.setProperties({ status: 'pending' }));
    assert.strictEqual(declaration.statusLabel, 'In behandeling');

    run(() =>
      declaration.setProperties({ status: 'paid', paidByAlpha: false })
    );
    assert.strictEqual(declaration.statusLabel, 'Uitbetaald');
  });

  test('hasPayout only for an approved declaration not paid by Alpha', function (assert) {
    assert.false(declaration.hasPayout);

    run(() => declaration.setProperties({ approvedAt: new Date() }));
    assert.true(declaration.hasPayout);

    run(() => declaration.setProperties({ paidByAlpha: true }));
    assert.false(declaration.hasPayout);
  });

  test('isSettleable', function (assert) {
    run(() => declaration.setProperties({ status: 'approved' }));
    assert.true(declaration.isSettleable);

    run(() => declaration.setProperties({ status: 'paid' }));
    assert.false(declaration.isSettleable);
  });

  test('hasPdf', function (assert) {
    assert.false(declaration.hasPdf);

    run(() =>
      declaration.setProperties({ status: 'approved', approvedAt: new Date() })
    );
    assert.true(declaration.hasPdf);
  });

  test('receiptPreview only previews images', function (assert) {
    run(() =>
      declaration.setProperties({ receipt: 'data:image/png;base64,abc' })
    );
    assert.strictEqual(declaration.receiptPreview, 'data:image/png;base64,abc');

    run(() =>
      declaration.setProperties({ receipt: 'data:application/pdf;base64,abc' })
    );
    assert.strictEqual(declaration.receiptPreview, null);
  });
});
