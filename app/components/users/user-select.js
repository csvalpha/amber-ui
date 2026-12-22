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
// The other arguments are passed on to PowerSelect. When a search finds exactly one user, that user is
// picked right away, as if it was clicked.
export default class UserSelect extends Component {
  @service store;

  lastSearch = 0;

  get labelField() {
    return this.args.labelField ?? 'fullName';
  }

  // PowerSelect passes its API as the second argument
  search = async (term, select) => {
    const search = ++this.lastSearch;
    // later() instead of setTimeout, so tests wait for it
    await new Promise((resolve) => later(resolve, DEBOUNCE_MS));
    // A newer search replaces this one
    if (search !== this.lastSearch) return [];

    const users = await this.store.query('user', {
      filter: { ...this.args.filter, search: term },
      sort: 'first_name',
      page: { size: MAX_RESULTS },
    });
    if (users.length === 1 && search === this.lastSearch) {
      select.actions.choose(users[0]);
    }
    return users;
  };
}
