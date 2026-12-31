import { AuthenticatedRoute } from 'amber-ui/routes/application/application';

export default class PostRoute extends AuthenticatedRoute {
  queryParams = {};

  canAccess() {
    return this.abilities.can('show forum/posts');
  }

  model(params) {
    // Wait for the API: someone else can have deleted the post, which then
    // shows the not found page instead of a form for a post that is gone
    return this.store.findRecord('forum/post', params.post_id, {
      reload: true,
    });
  }
}
