import EditController from 'amber-ui/controllers/application/edit';

export default class NewController extends EditController {
  successMessage = 'Aanmaken gelukt!';
  cancelMessage = 'Aanmaken geannuleerd.';
  cancelTransitionTarget = null; // default should not be successTransitionTarget, in contrast to the edit controller

  // A getter and not a class field, so subclasses can override it with a getter
  get cancelTransitionModel() {
    return null;
  }
}
