import { AuthenticatedRoute } from 'amber-ui/routes/application/application';

export default class CategoriesIndexRoute extends AuthenticatedRoute {
  get pageActions() {
    return [
      {
        link: 'forum.categories.new',
        title: 'Nieuwe categorie',
        icon: 'plus',
        canAccess: this.abilities.can('create forum/categories'),
      },
    ];
  }

  canAccess() {
    return this.abilities.can('show forum/categories');
  }

  async model() {
    // store.query returns a plain promise, which the template can't iterate
    const [categories, recentThreads] = await Promise.all([
      this.store.queryAll('forum/category', { sort: '-updated_at' }),
      this.store.query('forum/thread', {
        sort: '-updated_at',
        page: { number: '1', size: 7 },
      }),
    ]);
    return { categories, recentThreads };
  }
}
