import FilterableAndSortableController from 'amber-ui/controllers/application/filterable-and-sortable';
import { tracked } from '@glimmer/tracking';
import { firstObject } from 'amber-ui/utils/array';

export default class GroupsIndexController extends FilterableAndSortableController {
  @tracked sortedAttribute = 'name';

  @tracked showAdministrative = false;
  @tracked showInactive = false;

  routeOnEnter = 'groups.group';
  queryParams = {
    selectedGroupKind: 'kind',
    search: 'search',
    sort: 'sort',
    showAdministrative: 'administrative',
    showInactive: 'inactive',
  };

  sortableAttributes = [
    {
      value: 'name',
      label: 'Naam',
    },
  ];

  _selectedGroupKindOverride;

  get groupKinds() {
    if (this.search) {
      return ['zoekresultaten'];
    }

    return [
      'bestuur',
      'commissie',
      'dispuut',
      'genootschap',
      'groep',
      'huis',
      'kiemgroep',
      'werkgroep',
      'kring',
      'lichting',
      'curiositas',
      'zal',
    ];
  }

  get groupKinds2() {
    if (this.search) {
      return ['zoekresultaten'];
    }

    return [
      'bestuur',
      'commissie',
      'dispuut',
      'genootschap',
      'groep',
      'huis',
      'werkgroep',
      'kring',
      'lichting',
      'curiositas',
      'zal',
    ];
  }

  get selectedGroupKind() {
    return this.search
      ? 'zoekresultaten'
      : this._selectedGroupKindOverride || firstObject(this.groupKinds);
  }

  set selectedGroupKind(value) {
    if (value !== 'zoekresultaten') {
      this._selectedGroupKindOverride = value;
    }
  }
}
