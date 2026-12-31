import { module, test } from 'qunit';
import { setupApplicationTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { authenticateSession } from 'ember-simple-auth/test-support';
import { click, visit } from '@ember/test-helpers';
import { Response } from 'miragejs';

const refuse = (status) => () =>
  new Response(status, {}, { errors: [{ status: `${status}` }] });

module('Acceptance | records the API refuses', function (hooks) {
  setupApplicationTest(hooks);
  setupMirage(hooks);

  hooks.beforeEach(async function () {
    this.server.create('user', { id: 1 });
    await authenticateSession({ access_token: 'token' }); // eslint-disable-line camelcase
    this.owner.lookup('service:session').hasPermission = (name) =>
      name.startsWith('photo') ||
      name.startsWith('forum/') ||
      ['user.read', 'group.read'].includes(name);
  });

  test('a photo of an album that can not be loaded opens the not found page', async function (assert) {
    this.server.get('/photos', () => ({
      data: [
        {
          type: 'photos',
          id: '5',
          relationships: {
            // eslint-disable-next-line camelcase -- API name
            photo_album: { data: { type: 'photo_albums', id: '9' } },
          },
        },
      ],
    }));
    this.server.get('/users/:id', () => ({
      data: {
        type: 'users',
        id: '1',
        relationships: { photos: { links: { related: '/v2/photos' } } },
      },
    }));
    this.server.get('/photo_albums/:id', (schema, { params }) =>
      params.id === '8'
        ? {
            data: {
              type: 'photo_albums',
              id: '8',
              attributes: { title: 'Feest' },
            },
          }
        : refuse(404)()
    );

    // The breadcrumbs only link to an album once an album has been opened
    await visit('/photo-albums/8/photos');
    await visit('/users/1/photos');
    await click('.photo-album-image-card a');

    assert.dom('.main').includesText('404');

    await visit('/groups');

    assert.dom('.breadcrumb-item:last-child').hasText('Groepen');
  });

  test('a deleted forum post can not be edited', async function (assert) {
    this.server.create('forum-category', { id: 1 });
    this.server.create('forum-thread', { id: 1 });
    this.server.get('/forum/posts/:id', refuse(404));
    this.owner.lookup('service:store').push({
      data: { type: 'forum/post', id: '3', attributes: { message: 'weg' } },
    });

    await visit('/forum/categories/1/threads/1/posts/3/edit');

    assert.dom('.main').includesText('404');
  });

  test('a group opens without loading memberships the user may not see', async function (assert) {
    this.server.get('/groups/:id', () => ({
      data: {
        type: 'groups',
        id: '1',
        attributes: { name: 'Bestuur' },
        relationships: {
          memberships: { links: { related: '/v2/memberships' } },
        },
      },
    }));
    this.server.get('/memberships', () => {
      assert.step('memberships');
      return refuse(403)();
    });

    await visit('/groups/1');

    assert.dom('.card-header').includesText('Bestuur');
    assert.verifySteps([]);
  });
});
