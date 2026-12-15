import { getContext } from '@ember/test-helpers';

// Makes the media service report the given breakpoint from app/breakpoints.js.
export function setBreakpoint(name) {
  getContext().owner.lookup('service:media').setBreakpoint(name);
}
