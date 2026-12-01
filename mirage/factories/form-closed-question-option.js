import { Factory } from 'miragejs';
import { faker } from '@faker-js/faker';

export default Factory.extend({
  option: faker.lorem.sentence,
  position: faker.number.int,
});
