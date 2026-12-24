import { JSONAPISerializer } from 'miragejs';
import { underscore } from '@ember/string';

const modelNames = {
  'form-closed-question': 'closed_questions',
  'form-closed-question-answer': 'closed_question_answers',
  'form-closed-question-option': 'closed_question_options',
  'form-form': 'forms',
  'form-open-question': 'open_questions',
  'form-open-question-answer': 'open_question_answers',
  'form-response': 'responses',
  'forum-category': 'categories',
  'forum-post': 'posts',
  'forum-thread': 'threads',
};

export default JSONAPISerializer.extend({
  typeKeyForModel(model) {
    if (model.modelName in modelNames) {
      return modelNames[model.modelName];
    }

    return underscore(JSONAPISerializer.prototype.typeKeyForModel(model));
  },
  serialize(object) {
    // This is how to call super, as Mirage borrows
    // [Backbone's implementation of extend](http://backbonejs.org/#Model-extend).
    const json = JSONAPISerializer.prototype.serialize.apply(this, arguments);

    if (this.isCollection(object)) {
      json.meta = {
        // Like the API with stats[total]=count; Mirage does not page, so all models are in 1 page
        stats: { total: { count: object.length } },
      };
    }

    return json;
  },
  keyForAttribute(attr) {
    return underscore(attr);
  },
  keyForRelationship(modelName) {
    return underscore(modelName);
  },
});
