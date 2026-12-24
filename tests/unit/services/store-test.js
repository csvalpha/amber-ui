/* eslint-disable camelcase */
import { Response } from 'miragejs';
import { module, test } from 'qunit';
import { setupTest, setupRenderingTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { render, settled } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module('Unit | Service | store', function (hooks) {
  setupTest(hooks);
  setupMirage(hooks);

  hooks.beforeEach(function () {
    this.store = this.owner.lookup('service:store');
  });

  test('queryPaged converts paging params and exposes page meta', async function (assert) {
    assert.expect(6);
    this.server.createList('article', 3);
    this.server.get('/articles', function (schema, request) {
      assert.strictEqual(request.queryParams['page[number]'], '2');
      assert.strictEqual(request.queryParams['page[size]'], '5');
      assert.strictEqual(request.queryParams['stats[total]'], 'count');
      const json = this.serialize(schema.articles.all());
      // 18 articles in pages of 5 are 4 pages
      json.meta = { stats: { total: { count: 18 } } };
      return json;
    });

    const result = await this.store.queryPaged('article', {
      page: 2,
      perPage: 5,
    });

    assert.strictEqual(result.length, 3);
    assert.strictEqual(result.meta.totalPages, 4);
    assert.strictEqual(result.meta.page, 2);
  });

  test('queryPaged asks for 25 per page by default', async function (assert) {
    assert.expect(1);
    this.server.get('/articles', function (schema, request) {
      assert.strictEqual(request.queryParams['page[size]'], '25');
      const json = this.serialize(schema.articles.all());
      return json;
    });

    await this.store.queryPaged('article', { page: 1 });
  });

  test('queryAll asks page after page until it has every record', async function (assert) {
    const pages = [];
    const sorts = [];
    this.server.get('/articles', (schema, request) => {
      const number = Number(request.queryParams['page[number]']);
      const size = Number(request.queryParams['page[size]']);
      pages.push(number);
      sorts.push(request.queryParams.sort);
      // 150 articles: a full first page and half a second one
      const count = Math.min(size, 150 - (number - 1) * size);
      return {
        data: Array.from({ length: count }, (_, i) => ({
          id: String((number - 1) * size + i + 1),
          type: 'articles',
          attributes: { title: 'Article' },
        })),
        meta: { stats: { total: { count: 150 } } },
      };
    });

    const articles = await this.store.queryAll('article');

    assert.strictEqual(articles.length, 150);
    assert.deepEqual(pages, [1, 2]);
    assert.deepEqual(sorts, ['id', 'id'], 'pages have a fixed order');
  });

  test('queryAll keeps the sort it is given', async function (assert) {
    let sort;
    this.server.get('/articles', (schema, request) => {
      sort = request.queryParams.sort;
      return { data: [] };
    });

    await this.store.queryAll('article', { sort: 'title' });

    assert.strictEqual(sort, 'title');
  });

  test('queryAll stops at the total the API counted', async function (assert) {
    // Mirage does not page: every request returns all records
    this.server.createList('article', 100);
    let requests = 0;
    this.server.get('/articles', function (schema) {
      requests++;
      return this.serialize(schema.articles.all());
    });

    const articles = await this.store.queryAll('article');

    assert.strictEqual(articles.length, 100);
    assert.strictEqual(requests, 1);
  });

  test('findRecord goes through the adapter and serializer', async function (assert) {
    this.server.get('/static_pages/:id', (schema, request) => ({
      data: {
        id: '7',
        type: 'static_pages',
        attributes: {
          slug: request.params.id,
          title: 'About',
          publicly_visible: true,
        },
      },
    }));

    const page = await this.store.findRecord('static-page', 'about');

    assert.strictEqual(page.id, 'about', 'the slug is used as id');
    assert.strictEqual(page.title, 'About');
    assert.true(page.publiclyVisible, 'snake_case attributes are mapped');
  });

  test('findAll maps API types to namespaced models', async function (assert) {
    this.server.get('/forum/categories', () => ({
      data: [
        { id: '1', type: 'categories', attributes: { name: 'General' } },
        { id: '2', type: 'categories', attributes: { name: 'Off topic' } },
      ],
    }));

    const categories = await this.store.findAll('forum/category');

    assert.deepEqual(
      categories.map((category) => category.name),
      ['General', 'Off topic']
    );
    assert.strictEqual(
      this.store.peekRecord('forum/category', '1').name,
      'General'
    );
  });

  test('query maps the search param to a filter', async function (assert) {
    assert.expect(2);
    this.server.get('/articles', (schema, request) => {
      assert.strictEqual(request.queryParams['filter[search]'], 'agenda');
      assert.strictEqual(request.queryParams.search, undefined);
      return { data: [] };
    });

    await this.store.query('article', { search: 'agenda' });
  });

  test('query on users uses the me filter', async function (assert) {
    this.server.create('user', { id: 1 });
    this.server.create('user', { id: 2 });

    const users = await this.store.query('user', { me: true });

    assert.deepEqual(
      users.map((user) => user.id),
      ['1']
    );
  });

  test('saving a record sends underscored attributes', async function (assert) {
    assert.expect(4);
    this.server.post('/static_pages', (schema, request) => {
      const { data } = JSON.parse(request.requestBody);
      assert.strictEqual(data.type, 'static_pages');
      assert.true(data.attributes.publicly_visible);
      return {
        data: {
          id: '3',
          type: 'static_pages',
          attributes: { ...data.attributes, slug: 'new-page' },
        },
      };
    });

    const page = this.store.createRecord('static-page', {
      title: 'New page',
      publiclyVisible: true,
    });
    await page.save();

    assert.strictEqual(page.id, 'new-page');
    assert.false(page.isNew);
  });

  test('records can be reloaded and destroyed', async function (assert) {
    let title = 'First';
    this.server.get('/articles/:id', (schema, request) => ({
      data: { id: request.params.id, type: 'articles', attributes: { title } },
    }));
    this.server.delete('/articles/:id', () => new Response(204));

    const article = await this.store.findRecord('article', '1');
    title = 'Second';
    await article.reload();
    assert.strictEqual(article.title, 'Second');

    await article.destroyRecord();
    assert.true(article.isDeleted);
    assert.strictEqual(this.store.peekRecord('article', '1'), null);
  });

  test('hasMany relationships can be reloaded', async function (assert) {
    const thread = this.server.create('forum-thread');
    const posts = this.server.createList('forum-post', 2, { thread });
    this.server.get('/forum/threads/:id', () => ({
      data: {
        id: thread.id,
        type: 'threads',
        attributes: { title: 'Thread' },
        relationships: {
          posts: { data: posts.map(({ id }) => ({ id, type: 'posts' })) },
        },
      },
    }));

    const record = await this.store.findRecord('forum/thread', thread.id);
    const reloaded = await record.hasMany('posts').reload();

    assert.strictEqual(reloaded.length, 2);
  });

  test('loading a hasMany skips new records without an id', async function (assert) {
    const requests = [];
    this.server.get('/form/responses/:id', (schema, request) => {
      requests.push(request.url);
      return { data: { id: request.params.id, type: 'responses' } };
    });
    this.server.get('/form/responses', (schema, request) => {
      requests.push(request.url);
      return { data: [] };
    });
    this.store.push({
      data: {
        id: '1',
        type: 'form/form',
        relationships: {
          responses: { data: [{ id: '2', type: 'form/response' }] },
        },
      },
    });
    const form = this.store.peekRecord('form/form', '1');
    const newResponse = this.store.createRecord('form/response', { form });

    const responses = await form.responses;

    assert.deepEqual(requests, ['/api/v2/form/responses/2']);
    assert.deepEqual(
      responses.map((response) => response.id),
      ['2', null]
    );
    assert.true(responses.includes(newResponse));
  });
});

module('Integration | Service | store reactivity', function (hooks) {
  setupRenderingTest(hooks);

  test('templates update when a record changes', async function (assert) {
    const store = this.owner.lookup('service:store');
    this.page = store.createRecord('static-page', { title: 'Before' });

    await render(hbs`<p>{{this.page.title}}</p>`);
    assert.dom('p').hasText('Before');

    this.page.title = 'After';
    await settled();
    assert.dom('p').hasText('After');
  });
});
