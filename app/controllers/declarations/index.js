import FilterableAndSortableController from 'amber-ui/controllers/application/filterable-and-sortable';
import { STATUS_LABELS } from 'amber-ui/models/declaration';
import { action } from '@ember/object';
import { tracked } from '@glimmer/tracking';

export default class DeclarationsIndexController extends FilterableAndSortableController {
  @tracked sortedAttribute = 'created_at';
  @tracked sortedAscending = false;
  @tracked status = null;
  // 'true' (geboekt) or 'false' (nog te boeken), only for the treasurer
  @tracked booked = null;
  // Tracked so resetting it in setStatus updates the query param
  @tracked page = 1;

  queryParams = ['search', 'sort', 'page', 'status', 'booked'];

  bookedOptions = [
    { value: 'false', label: 'Nog te boeken' },
    { value: 'true', label: 'Geboekt' },
  ];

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
  setBooked(event) {
    this.booked = event.target.value || null;
    this.page = 1;
  }

  @action
  setStatus(event) {
    this.status = event.target.value || null;
    this.page = 1;
  }
}
