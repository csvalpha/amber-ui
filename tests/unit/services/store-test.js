import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';

module('Unit | Service | store', function (hooks) {
  setupTest(hooks);
  setupMirage(hooks);

  test('queryPaged converts paging params and exposes page meta', async function (assert) {
    assert.expect(5);
    this.server.createList('article', 3);
    this.server.get('/articles', function (schema, request) {
      assert.strictEqual(request.queryParams['page[number]'], '2');
      assert.strictEqual(request.queryParams['page[size]'], '5');
      const json = this.serialize(schema.articles.all());
      json.meta = { page_count: 4 }; // eslint-disable-line camelcase
      return json;
    });

    const store = this.owner.lookup('service:store');
    const result = await store.queryPaged('article', { page: 2, perPage: 5 });

    assert.strictEqual(result.length, 3);
    assert.strictEqual(result.meta.totalPages, 4);
    assert.strictEqual(result.meta.page, 2);
  });
});
