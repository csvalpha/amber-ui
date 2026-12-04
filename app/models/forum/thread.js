import Model, { belongsTo, hasMany, attr } from '@ember-data/model';
import { inject as service } from '@ember/service';
import { isNone } from '@ember/utils';
import { tracked } from '@glimmer/tracking';
import { assign } from '@ember/polyfills';

export default class Thread extends Model {
  @service store;
  // Properties
  @attr title;
  @attr read;
  @attr('date') closedAt;
  @attr('date') createdAt;
  @attr('date') updatedAt;
  @attr amountOfPosts;

  // Relations
  @belongsTo('user', { async: true, inverse: null }) author;
  @belongsTo('forum/category', { async: true, inverse: 'threads' }) category;
  @hasMany('forum/post', { async: true, inverse: 'thread', sort: 'created_at' })
  posts;

  @tracked
  postsPaged;

  pagingParams;

  get firstPost() {
    return this.posts.get('firstObject');
  }

  async queryPostsPaged(params = null) {
    if (params) {
      assign(params, { filter: { thread: this.id }, sort: 'created_at' });
      // eslint-disable-next-line no-undef
      this.pagingParams = structuredClone(params);
    } else {
      // eslint-disable-next-line no-undef
      params = structuredClone(this.pagingParams);
    }
    this.postsPaged = await this.store.queryPaged('forum/post', params);
  }

  get isOpen() {
    return this.closedAt === null;
  }

  set isOpen(value) {
    if (value) {
      this.closedAt = null;
    } else {
      this.closedAt = new Date();
    }
  }

  async saveWithFirstPost() {
    const post = await this.firstPost;
    if (isNone(post.message)) {
      throw new Error('Je moet eerst een bericht invullen.');
    } else {
      const response = await this.save();
      const firstPost = await response.firstPost;
      await firstPost.save();
      return response;
    }
  }

  rollbackAttributesAndPosts() {
    this.rollbackAttributes();
    this.posts.forEach((post) => {
      post.rollbackAttributes();
    });
  }
}
