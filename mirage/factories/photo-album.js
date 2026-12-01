import { Factory } from 'miragejs';
import { faker } from '@faker-js/faker';

export default Factory.extend({
  title: faker.lorem.sentence,
  date: faker.date.recent,
});
