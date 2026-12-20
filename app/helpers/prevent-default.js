import { helper } from '@ember/component/helper';

// Prevents the default action (e.g. a form submit reloading the page) and then calls the function
// without arguments, so the event is not mistaken for one of its own parameters
export function preventDefault([functionToCall]) {
  return function (event) {
    event.preventDefault();
    return functionToCall.call(this);
  };
}

export default helper(preventDefault);
