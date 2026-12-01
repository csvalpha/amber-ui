import Component from '@glimmer/component';
import { htmlSafe } from '@ember/template';

export default class PublicActivityCardSmallComponent extends Component {
  get style() {
    if (this.args.activity.coverPhotoUrl) {
      return htmlSafe(
        `background-image: url(${this.args.activity.coverPhotoUrl})`
      );
    }
    return htmlSafe(
      'background: center/cover url(/images/fallback/public_coverphoto_default.png), rgb(0 0 0 / 12%);'
    );
  }
}
