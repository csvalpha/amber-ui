import Controller from '@ember/controller';
import { action } from '@ember/object';
import { inject as service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { sortBy } from 'amber-ui/utils/array';

export default class ArticleIndexController extends Controller {
  @service store;
  @service flashNotice;
  @service session;

  @tracked newArticleComment = '';

  get sortedArticleComments() {
    return sortBy(this.model.comments, 'createdAt');
  }

  @action
  submitArticleComment() {
    if (this.newArticleComment.trim().length > 0) {
      const articleComment = this.store.createRecord('articleComment', {
        content: this.newArticleComment,
        article: this.model,
        user: this.session.get('currentUser'),
      });
      articleComment.save().then(() => {
        this.flashNotice.sendSuccess('Reactie opgeslagen!');
      });
      this.newArticleComment = '';
    }
  }
}
