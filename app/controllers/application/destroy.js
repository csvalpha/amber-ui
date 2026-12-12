import EditController from 'amber-ui/controllers/application/edit';
import { action } from '@ember/object';
import { tracked } from '@glimmer/tracking';

export default class DestroyController extends EditController {
  @tracked destroyed = false;

  successMessage = 'Verwijderen gelukt!';
  cancelMessage = 'Verwijderen geannuleerd.';
  cancelTransitionTarget = null;

  // A getter and not a class field: a class field would shadow the
  // successTransitionModel getters of subclasses, so they would redirect
  // without a model
  get successTransitionModel() {
    return null;
  }

  get cancelTransitionModel() {
    return this.model;
  }

  @action
  destroyModel() {
    this.modelSaveUtil.destroyModel(this.model);
  }

  onError(error) {
    // TODO: somehow incorporate the error into the message in a more robust
    //  manner?
    this.errorMessage = `Er ging iets fout bij het verwijderen: ${error}`;
  }

  transition() {
    // TODO: this does not quite work everywhere, because navigating back after
    //  the transition.
    if (this.destroyed) {
      this.router.replaceWith(...arguments);
    } else {
      this.router.transitionTo(...arguments);
    }
  }
}
