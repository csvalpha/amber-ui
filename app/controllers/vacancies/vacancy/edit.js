import EditController from 'amber-ui/controllers/application/edit';
import { action } from '@ember/object';
import { service } from '@ember/service';

export default class VacancyEditController extends EditController {
  @service store;
  @service abilities;
  @service session;

  successMessage = 'Vacature opgeslagen!';
  successTransitionTarget = 'vacancies.vacancy';

  get groups() {
    if (this.abilities.can('select all groups for vacancies')) {
      return this.store.queryAll('group');
    }
    return this.session.currentUser.get('groups');
  }

  @action
  coverPhotoLoaded(file) {
    const vacancy = this.model;
    vacancy.set('coverPhoto', file.data);
  }
}
