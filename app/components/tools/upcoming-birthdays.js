import Component from '@glimmer/component';
import { inject as service } from '@ember/service';
import { compare } from '@ember/utils';
import { toArray } from 'amber-ui/utils/array';

export default class ToolsUpcomingBirthdaysComponent extends Component {
  @service store;

  users = this.store.query('user', {
    // eslint-disable-next-line camelcase
    filter: { upcoming_birthdays: true, group: 'Leden' },
  });

  get sortedUsers() {
    return toArray(this.users).sort(
      (a, b) =>
        compare(b.hasBirthdayToday, a.hasBirthdayToday) ||
        compare(a.upcomingBirthdayDate, b.upcomingBirthdayDate) ||
        compare(a.age, b.age)
    );
  }
}
