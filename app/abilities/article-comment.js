import { Ability } from 'ember-can';
import { inject as service } from '@ember/service';

export default class ArticleComment extends Ability {
  @service session;

  get canShow() {
    return this.session.hasPermission('article-comment.read');
  }

  get canCreate() {
    return this.session.hasPermission('article-comment.create');
  }

  get canDestroy() {
    return this.session.hasPermission('article-comment.destroy');
  }
}
