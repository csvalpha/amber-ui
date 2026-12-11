// Start the scroll-restoration service, so it listens to every transition.
export function initialize(appInstance) {
  appInstance.lookup('service:scroll-restoration');
}

export default { initialize };
