export default {
  lintOptions: {
    rules: {
      // Many keys are built dynamically (e.g. `model.${name}.name.one`),
      // which the linter cannot detect.
      'no-unused-keys': false,
    },
  },
};
