import Component from '@glimmer/component';
import { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { later } from '@ember/runloop';

// Wait this long after the last keystroke before searching
const DEBOUNCE_MS = 250;
const MAX_RESULTS = 20;

// A select of one user that searches the API as you type, instead of loading every user first
// (the API returns at most 100 users per request).
//
// @filter adds API filters, e.g. { group: 'Leden' }; @labelField is the user property that is shown.
// The other arguments are passed on to PowerSelect. When a search finds exactly one user, that user is
// picked right away, as if it was clicked. @autoSelect={{false}} turns that off, for a select that saves
// the choice immediately.
export default class UserSelect extends Component {
  @service store;
  @tracked searchFailed = false;

  lastSearch = 0;

  willDestroy() {
    super.willDestroy();
    this.cancelSearch();
  }

  get labelField() {
    return this.args.labelField ?? 'fullName';
  }

  get noMatchesMessage() {
    return this.searchFailed
      ? 'Gebruikers laden mislukt.'
      : 'Geen gebruikers gevonden';
  }

  // Called when the input changes (PowerSelect does not search for an empty input) and when the
  // select closes: the result of a search that is still running is not wanted anymore
  cancelSearch = () => {
    this.lastSearch++;
  };

  // PowerSelect passes its API as the second argument
  search = async (term, select) => {
    const search = ++this.lastSearch;
    // later() instead of setTimeout, so tests wait for it
    await new Promise((resolve) => later(resolve, DEBOUNCE_MS));
    // Cancelled, or replaced by a newer search
    if (search !== this.lastSearch) return [];

    let users = [];
    let failed = false;
    try {
      users = await this.store.query('user', {
        filter: { ...this.args.filter, search: term },
        sort: 'first_name',
        page: { size: MAX_RESULTS },
      });
    } catch {
      failed = true;
    }
    if (search !== this.lastSearch) return [];

    this.searchFailed = failed;
    if (users.length === 1 && this.args.autoSelect !== false) {
      select.actions.choose(users[0]);
    }
    return users;
  };
}
