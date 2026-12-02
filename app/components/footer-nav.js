import Component from '@glimmer/component';
import { inject as service } from '@ember/service';

export default class FooterNavComponent extends Component {
  @service session;
}
