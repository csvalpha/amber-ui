import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import Service from '@ember/service';
import { helper } from '@ember/component/helper';
import hbs from 'htmlbars-inline-precompile';

// Uses the real abilities, so a wrong argument to `can` in the template fails
module('Rendering | Component | forum/forum-post abilities', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    this.owner.register(
      'helper:moment-format',
      helper(() => '2-1-2026 13:05')
    );
    this.owner.setupRouter();

    const get = (values) => (key) => values[key];
    this.post = {
      id: '1',
      message: 'text',
      messageCamofied: 'text',
      createdAt: new Date(2026, 0, 2),
      updatedAt: new Date(2026, 0, 2),
      author: { id: '2', get: get({ id: '2' }) },
      get: get({ 'author.id': '2' }),
      thread: { get: get({ closedAt: null }) },
    };
  });

  const registerSession = (owner, { permissions = [], userId = '2' }) =>
    owner.register(
      'service:session',
      class extends Service {
        currentUser = { get: () => userId };
        hasPermission(name) {
          return permissions.includes(name);
        }
      }
    );

  test('the author of a post can edit it', async function (assert) {
    registerSession(this.owner, { userId: '2' });
    await render(hbs`<Forum::ForumPost @post={{this.post}} />`);

    assert.dom('[data-icon="pencil"]').exists();
  });

  test('another user without permission cannot edit it', async function (assert) {
    registerSession(this.owner, { userId: '3' });
    await render(hbs`<Forum::ForumPost @post={{this.post}} />`);

    assert.dom('[data-icon="pencil"]').doesNotExist();
  });
});
