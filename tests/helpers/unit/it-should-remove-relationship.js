import EmberObject from '@ember/object';
import { run } from '@ember/runloop';

export default async function (
  assert,
  route,
  relationshipName,
  relationshipType,
  relationshipParameters = {}
) {
  assert.expect(1);

  // Get the initial amount of models.
  const count = route.store.peekAll(relationshipType).length;
  const model = route.model();

  const relatedModels = await model[relationshipName];

  run(() => {
    relatedModels.push(
      route.store.createRecord(relationshipType, relationshipParameters)
    );

    // Set the current model.
    route.set('controller', EmberObject.create({ model }));

    // Deactivate the route.
    route.deactivate();
  });

  // There should be no new model.
  assert.strictEqual(
    route.store.peekAll(relationshipType).length,
    count,
    `There should be no new ${relationshipType} in the store after deactivation`
  );
}
