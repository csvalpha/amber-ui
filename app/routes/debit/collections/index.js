import { AuthenticatedRoute } from 'amber-ui/routes/application/application';

export default class CollectionsIndexRoute extends AuthenticatedRoute {
  get pageActions() {
    return [
      {
        link: 'debit.collections.new',
        title: 'Nieuwe incasso',
        icon: 'plus',
        canAccess: this.abilities.can('create debit/collections'),
      },
    ];
  }

  canAccess() {
    return this.abilities.can('show debit/collections');
  }

  model(params) {
    return this.store.queryPaged('debit/collection', params);
  }

  // The current user's own numbers: their transactions on these collections and the open one,
  // and their open declarations, all of them because they are added up. The page still works when these can not be loaded.
  async afterModel(collections, transition) {
    await super.afterModel(collections, transition);
    this.ownFinances = null;

    const user = this.session.currentUser;
    if (!user) {
      return;
    }

    try {
      const openCollection = await this.loadOpenCollection();
      const ids = new Set([...collections].map((collection) => collection.id));
      if (openCollection) {
        ids.add(openCollection.id);
      }

      const [transactions, declarations, ownUser] = await Promise.all([
        ids.size
          ? this.store.queryAll('debit/transaction', {
              // eslint-disable-next-line camelcase -- API filter names
              filter: { user_id: user.id, collection_id: [...ids].join(',') },
              include: 'collection',
            })
          : [],
        this.store.queryAll('declaration', {
          filter: {
            // eslint-disable-next-line camelcase -- API filter name
            user_id: user.id,
            status: 'pending,approved,partially_paid',
          },
        }),
        // Reloaded for an up to date outstanding amount
        this.store.findRecord('user', user.id, { reload: true }),
      ]);

      this.ownFinances = {
        userId: user.id,
        openCollection,
        transactions,
        declarations,
        outstandingAmount: ownUser.outstandingAmount ?? 0,
      };
    } catch {
      // Leave ownFinances empty, the list of collections is shown anyway
    }
  }

  // Like Debit::Collection.current in the API: the latest collection that is not finalized yet
  async loadOpenCollection() {
    const latest = await this.store.query('debit/collection', {
      sort: '-date',
      page: { number: 1, size: 5 },
    });
    return [...latest].find((collection) => !collection.isFinalized) ?? null;
  }

  setupController(controller) {
    super.setupController(...arguments);
    controller.ownFinances = this.ownFinances;
  }
}
