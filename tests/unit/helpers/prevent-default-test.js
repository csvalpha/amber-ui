import { module, test } from 'qunit';
import { preventDefault } from 'amber-ui/helpers/prevent-default';

module('Unit | Helper | prevent-default', function () {
  test('it prevents the default action and calls the function without arguments', function (assert) {
    let prevented = false;
    let receivedArguments;
    const handler = preventDefault([
      (...args) => {
        receivedArguments = args;
        return 'done';
      },
    ]);

    const result = handler({ preventDefault: () => (prevented = true) });

    assert.true(prevented);
    assert.deepEqual(receivedArguments, []);
    assert.strictEqual(result, 'done');
  });
});
