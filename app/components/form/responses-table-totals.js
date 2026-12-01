import Component from '@glimmer/component';

export default class ResponsesTableTotalsComponent extends Component {
  get amountOfVegetarians() {
    return this.args.form
      .get('responses')
      .filterBy('user.vegetarian', true)
      .filterBy('completed', true).length;
  }
}
