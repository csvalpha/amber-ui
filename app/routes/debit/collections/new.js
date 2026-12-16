import { AuthenticatedRoute } from 'amber-ui/routes/application/application';

export default class CollectionsNewRoute extends AuthenticatedRoute {
  breadcrumb = { title: 'Incasso aanmaken' };

  canAccess() {
    return this.abilities.can('create debit/collections');
  }

  model() {
    return this.store.createRecord('debit/collection');
  }

  // What members still owe from a previous collection: the new collection takes it over.
  // The form still works when these can not be loaded.
  async afterModel(model, transition) {
    await super.afterModel(model, transition);
    this.outstanding = null;
    try {
      const users = await this.store.query('user', {
        filter: { outstanding: true },
      });
      this.outstanding = [...users];
    } catch {
      // Leave outstanding empty, the form is shown anyway
    }
  }

  setupController(controller) {
    super.setupController(...arguments);
    controller.outstanding = this.outstanding;
  }

  deactivate() {
    super.deactivate();
    this.controller.model?.rollbackAttributes();
  }
}
