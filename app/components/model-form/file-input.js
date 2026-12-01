import { action } from '@ember/object';
import { tracked } from '@glimmer/tracking';
import ENV from 'amber-ui/config/environment';
import ModelFormTextInputComponent from './text-input';

export default class ModelFormFileInputComponent extends ModelFormTextInputComponent {
  @tracked fileTooBig = false;
  @tracked extensionNotPermitted = false;

  maxFilesize = ENV.maxFilesize;

  get validMimetypes() {
    return this.args.validMimetypes ?? 'image/jpeg,image/png';
  }

  get validExtensions() {
    return this.args.validExtensions ?? ['png', 'jpeg', 'jpg'];
  }

  get validExtensionsString() {
    return this.validExtensions.join(', ');
  }

  extensionInvalid(file) {
    const fileExtension = file.name.split('.').slice(-1)[0].toLowerCase();
    return !this.validExtensions.includes(fileExtension);
  }

  @action
  async fileLoaded(file) {
    this.fileTooBig = false;
    this.extensionNotPermitted = false;

    // File.size is in bytes
    if (file.size > this.maxFilesize * 1048576) {
      this.fileTooBig = true;
    } else if (this.extensionInvalid(file)) {
      this.extensionNotPermitted = true;
    } else {
      file.data = await file.readAsDataURL();
      this.args.loadedCallback(file);
    }
  }
}
