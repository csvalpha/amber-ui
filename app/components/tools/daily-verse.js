import Component from '@glimmer/component';
import { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';

export default class ToolsDailyVerseComponent extends Component {
  @service store;

  @tracked verses = [];

  constructor() {
    super(...arguments);

    this.store
      .findAll('daily-verse')
      .then((verses) => {
        this.verses = verses;
      })
      .catch(() => {
        // Hide the card when the verse service is down
        this.verses = [];
      });
  }
}
