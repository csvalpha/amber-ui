import FilterableAndSortableController from 'amber-ui/controllers/application/filterable-and-sortable';
import { STATUS_LABELS } from 'amber-ui/models/declaration';
import { action } from '@ember/object';
import { tracked } from '@glimmer/tracking';

export default class DeclarationsIndexController extends FilterableAndSortableController {
  @tracked sortedAttribute = 'created_at';
  @tracked sortedAscending = false;
  @tracked status = null;
  // Only the declarations the treasurer still has to book
  @tracked notBooked = false;
  // Tracked so resetting it in setStatus updates the query param
  @tracked page = 1;

  queryParams = ['search', 'sort', 'page', 'status', 'notBooked'];

  routeOnEnter = 'declarations.declaration';
  sortableAttributes = [
    { value: 'created_at', label: 'Ingediend op' },
    { value: 'purchase_date', label: 'Aankoopdatum' },
    { value: 'amount', label: 'Bedrag' },
  ];

  statusOptions = Object.entries(STATUS_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  @action
  setNotBooked(event) {
    this.notBooked = event.target.checked;
    this.page = 1;
  }

  @action
  setStatus(event) {
    this.status = event.target.value || null;
    this.page = 1;
  }
}
