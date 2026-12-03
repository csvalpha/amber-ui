import Component from '@glimmer/component';
import { action } from '@ember/object';
import { tracked } from '@glimmer/tracking';

export default class PhotoUploaderComponent extends Component {
  @tracked errors = {};

  @action
  async upload(file) {
    const maxBytes = (this.args.maxFilesize ?? 8) * 1048576;
    if (file.size > maxBytes) {
      this.setError(file, 'Bestand is te groot');
      return;
    }

    try {
      await file.upload(this.args.url, {
        fileKey: 'file',
        headers: this.args.headers,
      });
    } catch (error) {
      this.setError(file, 'Uploaden mislukt');
    }
  }

  setError(file, message) {
    this.errors = { ...this.errors, [file.id]: message };
  }
}
