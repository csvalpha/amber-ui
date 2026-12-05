import Component from '@glimmer/component';
import { inject as service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { compare } from '@ember/utils';

export default class ToolsUpcomingBirthdaysComponent extends Component {
  @service store;

  @tracked users = [];

  constructor() {
    super(...arguments);
    this.loadUsers();
  }

  async loadUsers() {
    const users = await this.store.query('user', {
      // eslint-disable-next-line camelcase
      filter: { upcoming_birthdays: true, group: 'Leden' },
    });
    if (!this.isDestroying) {
      this.users = users.slice();
    }
  }

  get sortedUsers() {
    return this.users.toSorted(
      (a, b) =>
        compare(b.hasBirthdayToday, a.hasBirthdayToday) ||
        compare(a.upcomingBirthdayDate, b.upcomingBirthdayDate) ||
        compare(a.age, b.age)
    );
  }
}
