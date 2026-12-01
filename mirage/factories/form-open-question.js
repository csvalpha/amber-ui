import { Factory } from 'miragejs';
import { faker } from '@faker-js/faker';

export default Factory.extend({
  question: faker.lorem.sentence,
  fieldType: () => faker.helpers.arrayElement(['number', 'text', 'textarea']),
  position: faker.number.int,
  required: faker.datatype.boolean,
});
