import { helper } from '@ember/component/helper';
import { htmlSafe } from '@ember/template';
import sanitizeHtml from 'amber-ui/utils/sanitize-html';

// Renders an HTML string from users or the API: `{{sanitize-html this.html}}`.
export default helper(function ([html]) {
  return htmlSafe(sanitizeHtml(html));
});
