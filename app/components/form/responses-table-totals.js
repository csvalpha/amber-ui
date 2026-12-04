import Component from '@glimmer/component';
import { filterBy } from 'amber-ui/utils/array';

export default class ResponsesTableTotalsComponent extends Component {
  get amountOfVegetarians() {
    return filterBy(
      filterBy(this.args.form.get('responses'), 'user.vegetarian', true),
      'completed',
      true
    ).length;
  }
}
