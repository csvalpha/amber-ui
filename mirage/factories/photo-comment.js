import { Factory } from 'ember-cli-mirage';
import { faker } from '@faker-js/faker';

export default Factory.extend({
  content: faker.lorem.paragraph,
  updatedAt: () => faker.date.recent({ days: 1 }),
  createdAt: () => faker.date.recent({ days: 14 }),
});
