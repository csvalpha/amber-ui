import Component from '@glimmer/component';
import { service } from '@ember/service';
import { later } from '@ember/runloop';

// Wait this long after the last keystroke before searching
const DEBOUNCE_MS = 250;
const MAX_RESULTS = 20;

// A select of one user that searches the API as you type, instead of loading every user first
// (the API returns at most 100 users per request).
//
// @filter adds API filters, e.g. { group: 'Leden' }; @labelField is the user property that is shown.
// The other arguments are passed on to PowerSelect.
export default class UserSelect extends Component {
  @service store;

  lastSearch = 0;

  get labelField() {
    return this.args.labelField ?? 'fullName';
  }

  search = async (term) => {
    const search = ++this.lastSearch;
    // later() instead of setTimeout, so tests wait for it
    await new Promise((resolve) => later(resolve, DEBOUNCE_MS));
    // A newer search replaces this one
    if (search !== this.lastSearch) return [];

    return this.store.query('user', {
      filter: { ...this.args.filter, search: term },
      sort: 'first_name',
      page: { size: MAX_RESULTS },
    });
  };
}
