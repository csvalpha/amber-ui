import JSONAPISerializer from '@ember-data/serializer/json-api';
import { underscore } from '@ember/string';

export default class Application extends JSONAPISerializer {
  // Remove all Links data, since AMBER API's JsonAPI::Resources
  // provides wrong links data for namespaced models
  normalize(typeHash, hash) {
    if (hash.relationships) {
      Object.keys(hash.relationships).forEach((relationship) => {
        if (hash.relationships[relationship].data) {
          delete hash.relationships[relationship].links;
        }
      });
    }

    return super.normalize(...arguments);
  }

  keyForAttribute(attr) {
    // Keys for attributes are underscored in the API (created_at)
    // while Ember uses kebab case (created-at)
    return underscore(attr);
  }

  keyForRelationship(key, relationship, method) {
    // Keys for attributes are underscored in the API (open_questions)
    // while Ember uses kebab case (open-questions)
    const result = super.keyForRelationship(key, relationship, method);
    return underscore(result);
  }

  modelNameFromPayloadKey(key) {
    // Add the namespace to the PayloadKey
    // The api gives type forms while Ember expects form/forms
    key = super.modelNameFromPayloadKey(key);
    if (
      [
        'form',
        'closed-question',
        'closed-question-answer',
        'closed-question-option',
        'open-question',
        'open-question-answer',
        'response',
      ].includes(key)
    ) {
      return `form/${key}`;
    }

    if (['category', 'post', 'thread'].includes(key)) {
      return `forum/${key}`;
    }

    if (['collection', 'transaction', 'mandate'].includes(key)) {
      return `debit/${key}`;
    }

    return key;
  }

  payloadKeyFromModelName(modelName) {
    // Remove the namespace from the modelName
    // The API expects forms while the Ember ModelName is form/forms
    const result = super.payloadKeyFromModelName(modelName);
    return underscore(result.split('/').pop());
  }
}
