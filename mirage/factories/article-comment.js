import { Factory } from 'miragejs';
import { faker } from '@faker-js/faker';

export default Factory.extend({
  content: faker.lorem.paragraph,
  updatedAt: () => faker.date.recent({ days: 1 }),
  createdAt: () => faker.date.recent({ days: 14 }),
});
