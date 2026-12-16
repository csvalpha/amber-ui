import FilterableAndSortableController from 'amber-ui/controllers/application/filterable-and-sortable';
import { tracked } from '@glimmer/tracking';

export default class CollectionsIndexController extends FilterableAndSortableController {
  @tracked sortedAttribute = 'date';
  @tracked sortedAscending = false;
  // Set by the route: { userId, openCollection, transactions, declarations, outstandingTransactions }
  @tracked ownFinances = null;

  queryParams = ['search', 'sort', 'page'];

  routeOnEnter = 'debit.collections.collection';
  sortableAttributes = [
    {
      value: 'name',
      label: 'Naam',
    },
    {
      value: 'date',
      label: 'Datum',
    },
  ];

  // The current user's amount per collection: on a finalized collection what was taken from their
  // bank account (after declarations and the cap), on an open one what is charged so far
  get collectionRows() {
    const amounts = new Map();
    (this.ownFinances?.transactions ?? []).forEach((transaction) => {
      const collectionId = transaction.belongsTo('collection').id();
      amounts.set(
        collectionId,
        (amounts.get(collectionId) ?? 0) + Number(transaction.amount)
      );
    });
    return [...this.model].map((collection) => ({
      collection,
      ownAmount: amounts.get(collection.id) ?? null,
    }));
  }
}
