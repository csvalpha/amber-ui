import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { isHTMLSafe } from '@ember/template';

module('Unit | Model | photo tag', function (hooks) {
  setupTest(hooks);

  test('tagStyle positions the tag as a safe style', function (assert) {
    const store = this.owner.lookup('service:store');
    const tag = store.createRecord('photo-tag', { x: '48.97', y: 32.8125 });

    assert.true(isHTMLSafe(tag.tagStyle));
    assert.strictEqual(tag.tagStyle.toString(), 'left: 48.97%; top: 32.8125%;');
  });

  test('tagStyle drops anything that is not a number', function (assert) {
    const store = this.owner.lookup('service:store');
    const tag = store.createRecord('photo-tag', {
      x: '10; background: red',
      y: 'abc',
    });

    assert.strictEqual(tag.tagStyle.toString(), 'left: 10%; top: NaN%;');
  });
});
