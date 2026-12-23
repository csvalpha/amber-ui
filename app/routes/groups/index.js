import { AuthenticatedRoute } from 'amber-ui/routes/application/application';
import { compareByRomanOrdinal } from 'amber-ui/utils/roman-numerals';

export default class GroupsIndexRoute extends AuthenticatedRoute {
  queryParams = {
    search: {
      refreshModel: true,
    },
    sort: {
      refreshModel: true,
    },
    selectedGroupKind: {
      as: 'kind',
      refreshModel: true,
    },
    showAdministrative: {
      as: 'administrative',
      refreshModel: true,
    },
    showInactive: {
      as: 'inactive',
      refreshModel: true,
    },
  };

  get pageActions() {
    return [
      {
        link: 'groups.new',
        title: 'Nieuwe groep',
        icon: 'plus',
        canAccess: this.abilities.can('create groups'),
      },
    ];
  }

  canAccess() {
    return this.abilities.can('show groups');
  }

  async model(params) {
    const sortBoardsByNumber =
      !params.search &&
      params.selectedGroupKind === 'bestuur' &&
      ['name', '-name'].includes(params.sort);

    if (!params.filter) {
      params.filter = {};
    }

    if (params.search) {
      params.filter.search = params.search;
    } else if (params.selectedGroupKind) {
      params.filter.kind = params.selectedGroupKind;
    }

    if (!params.showAdministrative) {
      params.filter.administrative = false;
    }

    if (!params.showInactive) {
      params.filter.active = true;
    }

    delete params.selectedGroupKind;
    delete params.showAdministrative;
    delete params.showInactive;
    delete params.search;
    const groups = await this.store.queryAll('group', params);
    if (!sortBoardsByNumber) {
      return groups;
    }

    // Board names hold a roman numeral ('XLe bestuur' is older than
    // 'XLIIIe bestuur'), which the API sorts alphabetically
    const sorted = groups
      .slice()
      .sort((a, b) => compareByRomanOrdinal(a.name, b.name));
    return params.sort === '-name' ? sorted.reverse() : sorted;
  }
}
