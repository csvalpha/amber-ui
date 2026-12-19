import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

// The base controllers used to declare these models as class fields, which
// shadowed the getters of their subclasses, so the redirect had no model
module('Unit | Controller | transition models of subclasses', function (hooks) {
  setupTest(hooks);

  hooks.beforeEach(function () {
    const calls = [];
    const router = this.owner.lookup('service:router');
    router.transitionTo = (...args) => calls.push(['transitionTo', ...args]);
    router.replaceWith = (...args) => calls.push(['replaceWith', ...args]);
    this.router = { calls };
  });

  const destroyCases = [
    ['article-comments/article-comment/destroy', 'article', 'articles.article'],
    [
      'forum/categories/category/threads/thread/posts/post/destroy',
      'thread',
      'forum.categories.category.threads.thread',
    ],
    [
      'forum/categories/category/threads/thread/destroy',
      'category',
      'forum.categories.category',
    ],
    [
      'debit/transactions/transaction/destroy',
      'collection',
      'debit.collections.collection',
    ],
  ];

  destroyCases.forEach(([name, property, target]) => {
    test(`${name} redirects to the ${property} after destroying`, function (assert) {
      const controller = this.owner.lookup(`controller:${name}`);
      controller[property] = { id: '3' };
      controller.destroyed = true;

      controller.modelSaveUtil.onSuccess();

      assert.deepEqual(this.router.calls, [['replaceWith', target, '3']]);
    });
  });

  test('photo-comment destroy redirects to the photo', async function (assert) {
    const controller = this.owner.lookup(
      'controller:photo-comments/photo-comment/destroy'
    );
    controller.photo = { id: '9', photoAlbum: Promise.resolve({ id: '2' }) };

    await controller.modelSaveUtil.onSuccess();
    await controller.photo.photoAlbum;

    assert.deepEqual(this.router.calls, [
      ['transitionTo', 'photo-albums.photo-album.photos.photo', '2', '9'],
    ]);
  });

  test('new forum thread cancel redirects to the category', async function (assert) {
    const controller = this.owner.lookup(
      'controller:forum/categories/category/threads/new'
    );
    controller.model = { category: Promise.resolve({ id: '4' }) };

    await controller.cancel();

    assert.deepEqual(this.router.calls, [
      ['transitionTo', 'forum.categories.category', '4'],
    ]);
  });

  test('photo album edit cancel redirects to the album', function (assert) {
    const controller = this.owner.lookup(
      'controller:photo-albums/photo-album/edit'
    );
    controller.model = { id: '8' };

    controller.cancel();

    assert.deepEqual(this.router.calls, [
      ['transitionTo', 'photo-albums.photo-album', '8'],
    ]);
  });

  test('destroy controllers without a model getter redirect without a model', function (assert) {
    const controller = this.owner.lookup(
      'controller:vacancies/vacancy/destroy'
    );
    controller.destroyed = true;

    controller.modelSaveUtil.onSuccess();

    assert.deepEqual(this.router.calls, [['replaceWith', 'vacancies']]);
  });
});
