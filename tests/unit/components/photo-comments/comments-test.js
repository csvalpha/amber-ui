import { module, test } from 'qunit';
import Comments from 'amber-ui/components/photo-comments/comments';

module('Unit | Component | photo-comments/comments', function () {
  test('submitPhotoComment creates a photo-comment', async function (assert) {
    const photo = { reload: () => assert.step('reload') };
    // A Glimmer component can't be built by hand, so stub its services and args
    const component = Object.create(Comments.prototype);
    Object.defineProperties(component, {
      args: { value: { model: photo } },
      flashNotice: { value: { sendSuccess: () => {} } },
      store: {
        value: {
          createRecord(modelName, properties) {
            assert.step(modelName);
            assert.strictEqual(properties.content, 'Mooie foto');
            return { save: () => Promise.resolve() };
          },
        },
      },
    });
    component.content = ' Mooie foto ';

    await component.submitPhotoComment();

    assert.verifySteps(['photo-comment', 'reload']);
    assert.strictEqual(component.content, null);
  });
});
