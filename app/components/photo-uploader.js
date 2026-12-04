import Component from '@glimmer/component';
import { action } from '@ember/object';
import { tracked } from '@glimmer/tracking';

const VALID_TYPES = ['image/jpeg', 'image/png'];

class UploadItem {
  @tracked status = 'uploading';
  @tracked message = '';

  constructor(file) {
    this.file = file;
    this.name = file.name;
  }

  get progress() {
    return Math.round(this.file.progress ?? 0);
  }

  get isUploading() {
    return this.status === 'uploading';
  }

  get isDone() {
    return this.status === 'done';
  }

  get isFailed() {
    return this.status === 'failed';
  }
}

export default class PhotoUploaderComponent extends Component {
  @tracked items = [];

  get queueName() {
    return `photo-uploader-${this.args.url}`;
  }

  @action
  async upload(file) {
    const item = new UploadItem(file);
    this.items = [...this.items, item];

    const maxBytes = (this.args.maxFilesize ?? 8) * 1048576;
    if (!this.validType(file)) {
      this.finish(item, 'failed', 'Alleen jpg of png');
    } else if (file.size > maxBytes) {
      this.finish(item, 'failed', 'Bestand is te groot');
    } else {
      try {
        await file.upload(this.args.url, {
          fileKey: 'file',
          headers: this.args.headers,
        });
        this.finish(item, 'done');
      } catch (error) {
        this.finish(item, 'failed', 'Uploaden mislukt');
      }
    }
  }

  validType(file) {
    if (file.type) {
      return VALID_TYPES.includes(file.type);
    }
    // Some browsers leave the MIME type empty; fall back to the extension.
    return /\.(jpe?g|png)$/i.test(file.name);
  }

  finish(item, status, message = '') {
    item.status = status;
    item.message = message;
    // Drop the file from the queue so it doesn't block flushing; the item
    // keeps the result for display.
    item.file.queue?.remove(item.file);
  }
}
