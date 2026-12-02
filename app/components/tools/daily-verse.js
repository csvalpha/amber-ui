import Component from '@glimmer/component';
import { inject as service } from '@ember/service';

export default class ToolsDailyVerseComponent extends Component {
  @service store;

  verses = this.store.findAll('daily-verse');
}
