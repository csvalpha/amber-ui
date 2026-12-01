import { Factory } from 'miragejs';
import { faker } from '@faker-js/faker';

export default Factory.extend({
  content: faker.lorem.sentence,
  book: () => faker.number.int(250),
  chapter: () => faker.number.int(250),
  verse: () => faker.number.int(250),
});
