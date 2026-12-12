// Target for {{#in-element}}: the element in application.hbs that overlays
// (sidebar backdrop, modals) are rendered into.
export default function wormholeDestination() {
  return document.getElementById('ember-wormhole-destination');
}
