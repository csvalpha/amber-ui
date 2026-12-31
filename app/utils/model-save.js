export default class ModelSaveUtil {
  constructor(entity) {
    this.entity = entity;
  }

  sendSuccess() {
    if (this.entity?.successMessage != null) {
      this.entity.flashNotice?.sendSuccess(this.entity.successMessage);
    }
  }

  sendCancel() {
    if (this.entity?.cancelMessage != null) {
      this.entity.flashNotice?.sendInfo(this.entity.cancelMessage);
    }
  }

  transition(target, model) {
    target = target ?? 'index';
    const transitionArgs = model ? [target, model.id] : [target];
    if (this.entity.transition) {
      this.entity.transition(...transitionArgs);
    } else {
      this.entity.router.transitionTo(...transitionArgs);
    }
  }

  redirectSuccess() {
    const targetModel = this.entity?.successTransitionModel;
    if (this.entity.successTransitionTarget != null) {
      this.transition(this.entity.successTransitionTarget, targetModel);
    }
  }

  redirectCancel() {
    const targetModel = this.entity?.cancelTransitionModel;
    if (this.entity.cancelTransitionTarget != null) {
      this.transition(this.entity.cancelTransitionTarget, targetModel);
    }
  }

  onSuccess() {
    // Show notice
    this.sendSuccess();
    if (this.entity?.onSuccess) {
      this.entity.onSuccess();
    } else {
      // Redirect
      this.redirectSuccess();
    }
  }

  onCancel() {
    this.sendCancel();
    if (this.entity?.onCancel) {
      this.entity.onCancel();
    } else {
      this.redirectCancel();
    }
  }

  onError(error) {
    if (this.entity?.onError) {
      this.entity.onError(error);
    } else {
      if (error.errors) {
        this.entity.errorMessage = error.errors
          .map((err) => err.detail)
          .join(', ');
      } else {
        this.entity.errorMessage = String(error);
      }
    }
  }

  async saveModel(model) {
    this.entity.errorMessage = null;
    if (model != null) {
      try {
        const savedModel = await model.save();
        this.onSuccess(savedModel);
      } catch (error) {
        this.onError(error);
      }
    }
  }

  async saveModelWithForm(model) {
    this.entity.errorMessage = null;
    if (model != null) {
      try {
        const savedModel = await model.saveWithForm();
        this.onSuccess(savedModel);
      } catch (error) {
        this.onError(error);
      }
    }
  }

  destroyModel(model) {
    this.entity.errorMessage = null;
    // A double click must not delete the record twice
    if (model != null && model !== this.destroyingModel) {
      this.destroyingModel = model;
      model
        .destroyRecord()
        .then(() => {
          this.entity.destroyed = true;
          this.onSuccess();
        })
        .catch((error) => {
          this.destroyingModel = null;
          this.onError(error);
        });
    }
  }

  cancelEdit() {
    this.entity.errorMessage = null;
    this.onCancel();
  }
}
