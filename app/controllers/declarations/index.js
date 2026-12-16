import FilterableAndSortableController from 'amber-ui/controllers/application/filterable-and-sortable';
import { STATUS_LABELS } from 'amber-ui/models/declaration';
import { action } from '@ember/object';
import { tracked } from '@glimmer/tracking';

export default class DeclarationsIndexController extends FilterableAndSortableController {
  @tracked sortedAttribute = 'created_at';
  @tracked sortedAscending = false;
  @tracked status = null;
  // The year the fiscal year starts in, e.g. 2025 for 2025/2026
  @tracked fiscalYear = null;
  // Tracked so resetting it in setStatus updates the query param
  @tracked page = 1;

  queryParams = ['search', 'sort', 'page', 'status', 'fiscalYear'];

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

  // The fiscal year runs from 1 August to 31 July: the current one and the four before it
  get fiscalYearOptions() {
    const today = new Date();
    const current =
      today.getMonth() >= 7 ? today.getFullYear() : today.getFullYear() - 1;
    return [0, 1, 2, 3, 4].map((yearsAgo) => {
      const year = current - yearsAgo;
      return { value: String(year), label: `${year}/${year + 1}` };
    });
  }

  @action
  setFiscalYear(event) {
    this.fiscalYear = event.target.value || null;
    this.page = 1;
  }

  @action
  setStatus(event) {
    this.status = event.target.value || null;
    this.page = 1;
  }
}
