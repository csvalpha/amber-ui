import Component from '@glimmer/component';

export default class ResponsesTableTotalsComponent extends Component {
  get amountOfVegetarians() {
    const responses = this.args.form?.get('responses')?.content ?? [];
    return responses.filter(
      (response) => response.get('user.vegetarian') && response.completed
    ).length;
  }
}
