import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module('Integration | Component | tools/forum-posts', function (hooks) {
  setupRenderingTest(hooks);
  setupMirage(hooks);

  test('it renders the recent threads', async function (assert) {
    const category = this.server.create('forum-category');
    this.server.create('forum-thread', { title: 'Hallo forum', category });

    await render(hbs`<Tools::ForumPosts />`);

    assert.dom('.list-group-item').exists({ count: 1 });
    assert.dom('.list-group-item').includesText('Hallo forum');
  });

  test('it renders a message without threads', async function (assert) {
    await render(hbs`<Tools::ForumPosts />`);

    assert.dom('.list-group-item').hasText('Er zijn helaas geen forum topics!');
  });
});
