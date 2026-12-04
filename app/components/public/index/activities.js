import { action } from '@ember/object';
import { htmlSafe } from '@ember/template';
import { tracked } from '@glimmer/tracking';
import Component from '@glimmer/component';
import { objectAt } from 'amber-ui/utils/array';

export default class Activities extends Component {
  @tracked modalTitle = '';
  @tracked modalText = '';
  @tracked modalLocation = '';
  @tracked modalImage = '';
  @tracked modalIsOpen = false;

  @action
  openModal(activity) {
    this.modalTitle = activity.get('title');
    this.modalText = activity.get('description');
    this.modalLocation = activity.get('location');
    this.modalImage = activity.get('coverPhotoUrl');
    this.modalIsOpen = true;
  }

  @action
  closeModal() {
    this.modalIsOpen = false;
  }

  get modalImageStyle() {
    if (this.modalImage) {
      return htmlSafe(
        `background-image: url(${this.modalImage}); background-size: cover; background-position: center;"`
      );
    }
    return htmlSafe(
      'background: no-repeat center/40% url(/images/alphalogowhite-large.svg), #ffd218;"'
    );
  }

  get activitiesMatrix() {
    const { activities, doubleActivityColumns } = this.args;
    if (activities) {
      const matrix = [];
      for (
        let index = 0;
        index < activities.length;
        index += doubleActivityColumns ? 2 : 1
      ) {
        const pair = [objectAt(activities, index)];
        if (doubleActivityColumns && index + 1 < activities.length) {
          pair.push(objectAt(activities, index + 1));
        }
        matrix.push(pair);
      }
      return matrix;
    }
    return [];
  }
}
