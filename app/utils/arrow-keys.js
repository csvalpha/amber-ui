const DIRECTIONS = {
  ArrowLeft: 'previous',
  ArrowUp: 'previous',
  ArrowRight: 'next',
  ArrowDown: 'next',
};

// Calls `previous` or `next` when an arrow key is pressed outside of a text
// field. Returns a function that removes the listener.
export function bindArrowKeys(callbacks) {
  const onKeydown = (event) => {
    const direction = DIRECTIONS[event.key];
    const hasModifier =
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
    const isTyping =
      event.target.isContentEditable ||
      event.target.matches?.('input, select, textarea');

    if (!direction || hasModifier || isTyping) {
      return;
    }

    event.preventDefault();
    callbacks[direction]();
  };

  document.addEventListener('keydown', onKeydown);
  return () => document.removeEventListener('keydown', onKeydown);
}
