import { isHTMLSafe } from '@ember/template';

const escapes = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '`': '&#x60;',
  '=': '&#x3D;',
};

// Escapes a value for use in HTML, like Handlebars' escapeExpression (which
// is only reachable through the deprecated `ember` barrel import).
export default function escapeExpression(value) {
  if (value === null || value === undefined) {
    return '';
  }

  if (isHTMLSafe(value)) {
    return value.toString();
  }

  return String(value).replace(/[&<>"'`=]/g, (char) => escapes[char]);
}
