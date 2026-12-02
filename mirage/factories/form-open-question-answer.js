import { Factory } from 'miragejs';
import { faker } from '@faker-js/faker';

export default Factory.extend({
  answer() {
    return this.question.attrs.fieldType === 'number'
      ? faker.number.int()
      : faker.lorem.sentence();
  },
});
