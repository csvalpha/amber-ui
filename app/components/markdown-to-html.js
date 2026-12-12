import ShowdownComponent from 'ember-cli-showdown/components/markdown-to-html';
import { htmlSafe } from '@ember/template';
import sanitizeHtml from 'amber-ui/utils/sanitize-html';

// Overrides the <MarkdownToHtml> component of ember-cli-showdown, so every
// markdown render in the app is sanitized. Showdown does not strip raw HTML
// that users type in their markdown.
export default class MarkdownToHtmlComponent extends ShowdownComponent {
  get html() {
    return htmlSafe(sanitizeHtml(super.html.toString()));
  }
}
