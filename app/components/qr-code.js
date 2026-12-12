import Component from '@glimmer/component';
import { create } from 'qrcode';

// Renders @text as an SVG QR code, @size pixels wide (defaults to 100%).
export default class QrCode extends Component {
  get modules() {
    return create(this.args.text).modules;
  }

  get size() {
    return this.args.size ?? '100%';
  }

  get viewBox() {
    return `0 0 ${this.modules.size} ${this.modules.size}`;
  }

  // One path with a 1x1 square per dark module
  get path() {
    const { size } = this.modules;
    let d = '';
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (this.modules.get(y, x)) {
          d += `M${x} ${y}h1v1h-1z`;
        }
      }
    }
    return d;
  }
}
