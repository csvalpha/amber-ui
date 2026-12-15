import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Controller | articles/article/index', function (hooks) {
  setupTest(hooks);

  test('submitArticleComment creates an article-comment', function (assert) {
    const controller = this.owner.lookup('controller:articles/article/index');
    controller.model = { id: '1' };
    controller.store = {
      createRecord(modelName, properties) {
        assert.step(modelName);
        assert.strictEqual(properties.content, 'Mooi stuk');
        return { save: () => Promise.resolve() };
      },
    };
    controller.newArticleComment = 'Mooi stuk';

    controller.submitArticleComment();

    assert.verifySteps(['article-comment']);
    assert.strictEqual(controller.newArticleComment, '');
  });
});
