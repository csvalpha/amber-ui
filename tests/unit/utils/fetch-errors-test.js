import { module, test } from 'qunit';
import {
  isInvalidResponse,
  isNotFoundResponse,
} from 'amber-ui/utils/fetch-errors';

module('Unit | Utility | fetch-errors', function () {
  test('isInvalidResponse matches 422', function (assert) {
    assert.true(isInvalidResponse({ status: 422 }));
    assert.false(isInvalidResponse({ status: 404 }));
  });

  test('isNotFoundResponse matches 404', function (assert) {
    assert.true(isNotFoundResponse({ status: 404 }));
    assert.false(isNotFoundResponse({ status: 422 }));
  });
});
