import createDOMPurify from 'dompurify';

// Only YouTube embeds may stay as iframes. Our own `youtubeEmbed` showdown
// extension produces these, see app/initializers/register-showdown-extensions.js.
const ALLOWED_IFRAME_SRC =
  /^https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\/[\w-]+(?:\?[\w=&%-]*)?$/;

// Showdown writes table column alignment as `style="text-align:left;"`. That is
// the only inline style we keep.
const ALLOWED_STYLE = /^\s*text-align\s*:\s*(?:left|right|center)\s*;?\s*$/i;

// Tags that DOMPurify allows by default, but that have no place in user content.
const FORBID_TAGS = [
  'style',
  'form',
  'input',
  'button',
  'textarea',
  'select',
  'option',
  'meta',
  'link',
  'base',
];

const CONFIG = {
  ADD_TAGS: ['iframe'],
  ADD_ATTR: ['allowfullscreen', 'frameborder', 'target'],
  FORBID_TAGS,
  FORBID_ATTR: ['srcset', 'action', 'formaction'],
};

function isExternalLink(href) {
  try {
    const url = new URL(href, window.location.href);
    return (
      ['http:', 'https:'].includes(url.protocol) &&
      url.origin !== window.location.origin
    );
  } catch {
    return false;
  }
}

let purifier = null;

// A separate DOMPurify instance, so our hooks do not leak into other users of
// the library.
function getPurifier() {
  if (purifier) return purifier;

  purifier = createDOMPurify(window);

  purifier.addHook('uponSanitizeElement', (node, data) => {
    if (data.tagName !== 'iframe') return;

    const src = node.getAttribute('src') ?? '';
    if (!ALLOWED_IFRAME_SRC.test(src)) {
      node.parentNode?.removeChild(node);
    }
  });

  purifier.addHook('uponSanitizeAttribute', (node, data) => {
    if (data.attrName === 'style') {
      data.keepAttr = ALLOWED_STYLE.test(data.attrValue);
    }
    if (data.attrName === 'target') {
      data.keepAttr = data.attrValue === '_blank';
    }
  });

  purifier.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName !== 'A') return;

    const href = node.getAttribute('href');
    if (
      node.getAttribute('target') === '_blank' ||
      (href && isExternalLink(href))
    ) {
      node.setAttribute('rel', 'noopener noreferrer');
    }
  });

  return purifier;
}

// Strips scripts, event handlers, javascript: URLs, style, forms and every
// iframe that is not a YouTube embed from an HTML string. Use this for any
// HTML that comes from users or the API before it is marked htmlSafe.
export default function sanitizeHtml(html) {
  if (html === null || html === undefined) return '';
  return getPurifier().sanitize(String(html), CONFIG);
}
